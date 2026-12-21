const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const env = require("./config/env");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.CLIENT_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true
}));
app.use(compression());
// Webhooks need the raw body for signature checks, so they are mounted before the JSON parser.
app.use("/api/v1/webhooks", require("./modules/customers/webhooks.routes"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
if (env.NODE_ENV !== "test") app.use(morgan("dev"));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/api/v1/health", (req, res) => res.json({
  success: true, service: "SLICKO API", phase: 1, timestamp: new Date().toISOString()
}));
app.use("/api/v1/auth", require("./modules/auth/auth.routes"));
app.use("/api/v1/seller/auth", require("./modules/sellers/seller.routes"));
app.use("/api/v1/seller/products", require("./modules/sellers/seller.product.routes"));
app.use("/api/v1/seller/dashboard", require("./modules/sellers/seller.dashboard.routes"));
app.use("/api/v1/seller/orders", require("./modules/sellers/seller.order.routes"));
app.use("/api/v1/admin/delivery", require("./modules/delivery/delivery.routes"));
app.use("/api/v1/delivery", require("./modules/delivery/delivery.partner.routes"));
app.use("/api/v1/users", require("./modules/users/user.routes"));
app.use("/api/v1/categories", require("./modules/categories/category.routes"));
app.use("/api/v1/products", require("./modules/customers/products/product.routes"));
app.use("/api/v1/cart", require("./modules/customers/cart/cart.routes"));
app.use(
  "/api/v1/wishlist",
  require("./modules/customers/wishlist/wishlist.routes")
);
const orderRoutes = require("./modules/customers/orders/order.routes");
app.use("/api/v1/orders", orderRoutes.customerRouter);
app.use("/api/v1/admin/orders", orderRoutes.adminRouter);
app.use("/api/v1/returns", require("./modules/customers/returns/return.routes"));
app.use("/api/v1/banners", require("./modules/customers/banners/banner.routes"));
app.use("/api/v1/homepage", require("./modules/homepage/homepage.routes"));
app.use("/api/v1/newsletter", require("./modules/newsletter/newsletter.routes"));
app.use("/api/v1/tracking", require("./modules/customers/tracking/tracking.routes"));
app.use("/api/v1/payments", require("./modules/customers/payments/payment.routes"));
app.use("/api/v1/notifications", require("./modules/notifications/notification.routes"));
app.use(notFound);
app.use(errorHandler);
module.exports = app;
