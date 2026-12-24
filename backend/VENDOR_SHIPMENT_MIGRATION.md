# Vendor-wise shipment migration

Before deploying the vendor-wise shipment update to an existing database:

1. Take a verified MongoDB backup.
2. Stop the running SLICKO API so it cannot write shipments during migration.
3. Set `MONGODB_URI` to the intended database.
4. Run `npm run migrate:vendor-shipments`.
5. Review the migration summary, especially `preservedHistorical`.
6. Start the updated API and verify `GET /api/v1/tracking/orders/:orderId`.

The migration is safe to rerun for the supported cases. Multi-vendor legacy shipments with existing events are deliberately preserved as legacy single tracking histories; they are not split because the previous system did not record which vendor each scan belonged to.
