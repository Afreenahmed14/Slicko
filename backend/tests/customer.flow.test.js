// Needs a disposable MongoDB replica set (transactions). Set MONGODB_TEST_URI; the database name must contain "test".
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const User = require("../src/modules/users/user.model");
const Category = require("../src/modules/categories/category.model");
const Product = require("../src/modules/customers/products/product.model");
const Order = require("../src/modules/customers/orders/order.model");

const suite = process.env.MONGODB_TEST_URI ? describe : describe.skip;

suite("customer journey", () => {
  const api = "/api/v1";
  let customer, other, courier, product, secondProduct, orderId, qr, returnId;
  const auth = token => ({ Authorization: `Bearer ${token}` });
  const register = async email => (await request(app).post(`${api}/auth/register`)
    .send({ firstName: "Test", email, password: "password123" })).body.data.accessToken;
  const address = { fullName: "Test User", phone: "9999999999", line1: "1 Road", city: "Hyderabad", state: "TS", postalCode: "500001" };
  const scan = (status, eventId, token = courier) => request(app).post(`${api}/tracking/scan`).set(auth(token))
    .send({ qr, status, eventId, location: `Hub ${status}` });

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
    if (!mongoose.connection.name.includes("test")) throw new Error("Refusing to drop a non-test database");
    await mongoose.connection.dropDatabase();
    await Promise.all(Object.values(mongoose.models).map(m => m.init()));
    customer = await register("c1@x.test");
    other = await register("c2@x.test");
    await register("d@x.test");
    await User.updateOne({ email: "d@x.test" }, { role: "delivery" });
    courier = (await request(app).post(`${api}/auth/login`).send({ email: "d@x.test", password: "password123" })).body.data.accessToken;
    const category = await Category.create({ name: "Bags", slug: "bags" });
    product = await Product.create({ name: "Tote", slug: "tote", category: category._id, seller: new mongoose.Types.ObjectId(), price: 500, stock: 5 });
    secondProduct = await Product.create({ name: "Wallet", slug: "wallet", category: category._id, seller: new mongoose.Types.ObjectId(), price: 250, stock: 5 });
  }, 60000);
  afterAll(() => mongoose.disconnect());

  it("wishlist and cart enforce stock", async () => {
    const id = String(product._id);
    expect((await request(app).post(`${api}/wishlist/items`).set(auth(customer)).send({ productId: id })).status).toBe(200);
    expect((await request(app).delete(`${api}/wishlist`).set(auth(customer))).status).toBe(200);
    expect((await request(app).post(`${api}/cart/items`).set(auth(customer)).send({ productId: id, quantity: 9 })).status).toBe(400);
    expect((await request(app).post(`${api}/cart/items`).set(auth(customer)).send({ productId: id, quantity: 2 })).status).toBe(200);
    const summary = (await request(app).get(`${api}/orders/checkout/summary`).set(auth(customer))).body.data;
    expect(summary.total).toBe(1050);
  });

  it("places a COD order once, with a typed address", async () => {
    const place = () => request(app).post(`${api}/orders`).set(auth(customer)).set("Idempotency-Key", "key-1")
      .send({ address, saveAddress: true, paymentMethod: "cod" });
    const first = await place();
    expect(first.status).toBe(201);
    orderId = first.body.data.order._id;
    expect((await place()).body.data.order._id).toBe(orderId);
    expect((await Product.findById(product._id)).stock).toBe(3);
  });

  it("hides orders and tracking from other customers", async () => {
    for (const url of [`${api}/orders/${orderId}`, `${api}/orders/${orderId}/invoice`, `${api}/tracking/orders/${orderId}`]) {
      expect((await request(app).get(url).set(auth(other))).status).toBe(404);
    }
  });

  it("tracks through authorised scans only", async () => {
    const tracking = (await request(app).get(`${api}/tracking/orders/${orderId}`).set(auth(customer))).body.data.shipment;
    expect(tracking.timeline).toEqual([]);
    qr = tracking.qr;
    expect((await scan("picked_up", "scan-0001", customer)).status).toBe(403);
    expect((await scan("delivered", "scan-0000")).status).toBe(409);
    expect((await scan("picked_up", "scan-0001")).status).toBe(200);
    expect((await scan("picked_up", "scan-0001")).body.data.duplicate).toBe(true);
    expect((await request(app).post(`${api}/orders/${orderId}/cancel`).set(auth(customer)).send({ reason: "changed mind" })).status).toBe(409);
    expect((await scan("out_for_delivery", "scan-0002")).status).toBe(200);
    expect((await scan("delivered", "scan-0003")).status).toBe(200);
    expect((await Order.findById(orderId)).orderStatus).toBe("delivered");
  });

  it("accepts a return, limits quantity and starts reverse tracking", async () => {
    const order = await Order.findById(orderId);
    const items = [{ orderItemId: String(order.items[0]._id), quantity: 1 }];
    expect((await request(app).get(`${api}/returns/orders/${orderId}/eligibility`).set(auth(customer))).body.data.eligible).toBe(true);
    const created = await request(app).post(`${api}/returns/orders/${orderId}`).set(auth(customer)).send({ reason: "Wrong colour", items });
    expect(created.status).toBe(201);
    returnId = created.body.data.returnRequest._id;
    expect((await request(app).post(`${api}/returns/orders/${orderId}`).set(auth(customer)).send({ reason: "Wrong colour", items })).status).toBe(409);
    expect((await request(app).get(`${api}/returns/my/${returnId}`).set(auth(other))).status).toBe(404);
    expect((await request(app).get(`${api}/tracking/returns/${returnId}`).set(auth(customer))).body.data.shipment).toBeNull();
  });

  it("creates private notifications", async () => {
    const mine = (await request(app).get(`${api}/notifications`).set(auth(customer))).body.data;
    expect(mine.unread).toBeGreaterThanOrEqual(5);
    expect((await request(app).patch(`${api}/notifications/${mine.notifications[0]._id}/read`).set(auth(other))).status).toBe(404);
  });

  it("cancels an unshipped order and restores stock", async () => {
    await request(app).post(`${api}/cart/items`).set(auth(customer)).send({ productId: String(product._id), quantity: 1 });
    const placed = await request(app).post(`${api}/orders`).set(auth(customer)).send({ address, paymentMethod: "cod" });
    const res = await request(app).post(`${api}/orders/${placed.body.data.order._id}/cancel`).set(auth(customer)).send({ reason: "changed mind" });
    expect(res.status).toBe(200);
    expect((await Product.findById(product._id)).stock).toBe(3);
  });

  it("refreshes once per token and logs out", async () => {
    const agent = request.agent(app);
    const login = await agent.post(`${api}/auth/login`).send({ email: "c1@x.test", password: "password123" });
    const oldCookie = login.headers["set-cookie"][0].split(";")[0];
    expect((await agent.post(`${api}/auth/refresh`)).status).toBe(200);
    expect((await request(app).post(`${api}/auth/refresh`).set("Cookie", oldCookie)).status).toBe(401);
    expect((await agent.post(`${api}/auth/logout`)).status).toBe(200);
    expect((await agent.post(`${api}/auth/refresh`)).status).toBe(401);
  });
});
