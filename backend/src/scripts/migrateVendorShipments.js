const mongoose = require("mongoose");
const env = require("../config/env");
const Order = require("../modules/customers/orders/order.model");
const Shipment = require("../modules/customers/tracking/shipment.model");
const ReturnRequest = require("../modules/customers/returns/return.model");
const { ensureShipment } = require("../modules/customers/tracking/tracking.service");

async function main() {
  await mongoose.connect(env.MONGODB_URI);
  const collection = Shipment.collection;
  const indexes = await collection.indexes();
  const legacy = indexes.find(index =>
    index.unique && index.key?.order === 1 && index.key?.type === 1 &&
    index.key?.returnRequest === 1 && !Object.prototype.hasOwnProperty.call(index.key, "vendor")
  );
  if (legacy) {
    await collection.dropIndex(legacy.name);
    console.log(`Dropped legacy unique index: ${legacy.name}`);
  }

  const oldShipments = await Shipment.find({ vendor: null });
  let migrated = 0;
  let preservedHistorical = 0;
  for (const shipment of oldShipments) {
    const order = await Order.findById(shipment.order);
    if (!order) continue;
    let vendorIds = [];
    if (shipment.type === "forward") {
      vendorIds = [...new Map(order.items.map(item => [String(item.seller), item.seller])).values()];
    } else {
      const ret = shipment.returnRequest ? await ReturnRequest.findById(shipment.returnRequest) : null;
      const selected = new Set((ret?.items || []).map(item => String(item.orderItem)));
      vendorIds = [...new Map(order.items
        .filter(item => selected.has(String(item._id)))
        .map(item => [String(item.seller), item.seller])).values()];
    }

    if (vendorIds.length === 1) {
      shipment.vendor = vendorIds[0];
      await shipment.save();
      migrated += 1;
    } else if (vendorIds.length > 1 && shipment.events.length === 0) {
      await Shipment.deleteOne({ _id: shipment._id });
      for (const vendor of vendorIds) {
        await ensureShipment({
          order: order._id, user: order.user, type: shipment.type,
          returnRequest: shipment.returnRequest, vendor
        });
      }
      migrated += 1;
    } else if (vendorIds.length > 1) {
      // Existing tracking history cannot safely be split across vendors automatically.
      preservedHistorical += 1;
    }
  }

  await collection.createIndex(
    { order: 1, type: 1, returnRequest: 1, vendor: 1 },
    { unique: true, name: "uniq_order_type_return_vendor" }
  );
  console.log(JSON.stringify({ migrated, preservedHistorical }, null, 2));
  await mongoose.disconnect();
}

main().catch(async error => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
