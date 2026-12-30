// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const compression = require("compression");
// const cookieParser = require("cookie-parser");
// const morgan = require("morgan");
// const rateLimit = require("express-rate-limit");
// const env = require("./config/env");
// const notFound = require("./middleware/notFound");
// const errorHandler = require("./middleware/errorHandler");

// const app = express();
// app.disable("x-powered-by");
// app.use(helmet());
// app.use(cors({
//   origin(origin, callback) {
//     if (!origin || env.CLIENT_ORIGINS.includes(origin)) return callback(null, true);
//     return callback(new Error("Origin is not allowed by CORS"));
//   },
//   credentials: true
// }));
// app.use(compression());
// // Webhook signature verification requires the untouched request body.
// app.use("/api/v1/webhooks", require("./modules/customers/webhooks.routes"));
// app.use(express.json({ limit: "1mb" }));
// app.use(express.urlencoded({ extended: true, limit: "1mb" }));
// app.use(cookieParser());
// if (env.NODE_ENV !== "test") app.use(morgan("dev"));
// app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false }));

// app.get("/api/v1/health", (_req, res) => res.json({ success: true, service: "SLICKO API", phase: 1, timestamp: new Date().toISOString() }));
// app.use("/api/v1/auth", require("./modules/auth/auth.routes"));
// app.use("/api/v1/users", require("./modules/users/user.routes"));
// app.use("/api/v1/categories", require("./modules/categories/category.routes"));
// app.use("/api/v1/explore/reels", require("./modules/explore/reel.routes"));
// app.use("/api/v1/creators", require("./modules/explore/creator.routes"));
// // Seller portal
// app.use("/api/v1/seller/auth", require("./modules/sellers/seller.routes"));
// app.use("/api/v1/seller/products", require("./modules/sellers/seller.product.routes"));
// app.use("/api/v1/seller/dashboard", require("./modules/sellers/seller.dashboard.routes"));
// app.use("/api/v1/seller/orders", require("./modules/sellers/seller.order.routes"));
// app.use("/api/v1/seller", require("./modules/sellers/seller.application.routes"));
// // Admin portal
// app.use("/api/v1/admin", require("./modules/admin/admin.routes"));
// app.use("/api/v1/admin/delivery", require("./modules/delivery/delivery.routes"));
// // Customer storefront
// app.use("/api/v1/products", require("./modules/customers/products/product.routes"));
// app.use("/api/v1", require("./modules/customers/products/review.routes"));
// app.use("/api/v1/cart", require("./modules/customers/cart/cart.routes"));
// app.use("/api/v1/wishlist", require("./modules/customers/wishlist/wishlist.routes"));
// const orderRoutes = require("./modules/customers/orders/order.routes");
// app.use("/api/v1/orders", orderRoutes.customerRouter);
// app.use("/api/v1/admin/orders", orderRoutes.adminRouter);
// app.use("/api/v1/returns", require("./modules/customers/returns/return.routes"));
// app.use("/api/v1/banners", require("./modules/customers/banners/banner.routes"));
// app.use("/api/v1/homepage", require("./modules/homepage/homepage.routes"));
// app.use("/api/v1/newsletter", require("./modules/newsletter/newsletter.routes"));
// app.use("/api/v1/tracking", require("./modules/customers/tracking/tracking.routes"));
// app.use("/api/v1/payments", require("./modules/customers/payments/payment.routes"));
// app.use("/api/v1/notifications", require("./modules/notifications/notification.routes"));
// app.use("/api/v1/delivery", require("./modules/delivery/delivery.partner.routes"));
// app.use(notFound);
// app.use(errorHandler);
// module.exports = app;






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

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.CLIENT_ORIGINS.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(compression());

// Webhook signature verification requires the untouched request body.
app.use(
  "/api/v1/webhooks",
  require("./modules/customers/webhooks.routes")
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

if (env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  })
);

// Health check
app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    service: "SLICKO API",
    phase: 1,
    timestamp: new Date().toISOString(),
  });
});

// Authentication
app.use("/api/v1/auth", require("./modules/auth/auth.routes"));

// Users
app.use("/api/v1/users", require("./modules/users/user.routes"));

// Categories
app.use("/api/v1/categories", require("./modules/categories/category.routes"));

// Explore
app.use(
  "/api/v1/explore/reels",
  require("./modules/explore/reel.routes")
);
app.use(
  "/api/v1/creators",
  require("./modules/explore/creator.routes")
);

// Seller portal
app.use("/api/v1/seller/auth", require("./modules/sellers/seller.routes"));
app.use(
  "/api/v1/seller/products",
  require("./modules/sellers/seller.product.routes")
);
app.use("/api/v1/seller/media", require("./modules/sellers/seller.media.routes"));
app.use(
  "/api/v1/seller/dashboard",
  require("./modules/sellers/seller.dashboard.routes")
);
app.use(
  "/api/v1/seller/orders",
  require("./modules/sellers/seller.order.routes")
);
app.use(
  "/api/v1/seller",
  require("./modules/sellers/seller.application.routes")
);

// Admin portal
app.use("/api/v1/admin", require("./modules/admin/admin.routes"));
app.use("/api/v1/admin/pixabay", require("./modules/explore/pixabay-admin.routes"));
app.use(
  "/api/v1/admin/delivery",
  require("./modules/delivery/delivery.routes")
);

// Customer storefront
// Product listing: GET /api/v1/products
// Product search: GET /api/v1/products/search
// Trending: GET /api/v1/products/trending
// Brands: GET /api/v1/products/brands
// Single product: GET /api/v1/products/:productId

app.use(
  "/api/v1/products",
  require("./modules/customers/products/product.routes")
);

// Product reviews
app.use(
  "/api/v1",
  require("./modules/customers/products/review.routes")
);

// Cart
app.use("/api/v1/cart", require("./modules/customers/cart/cart.routes"));

// Wishlist
app.use(
  "/api/v1/wishlist",
  require("./modules/customers/wishlist/wishlist.routes")
);

// Orders
const orderRoutes = require("./modules/customers/orders/order.routes");

app.use("/api/v1/orders", orderRoutes.customerRouter);
app.use("/api/v1/admin/orders", orderRoutes.adminRouter);

// Returns
app.use(
  "/api/v1/returns",
  require("./modules/customers/returns/return.routes")
);

// Banners
app.use(
  "/api/v1/banners",
  require("./modules/customers/banners/banner.routes")
);

// Homepage
app.use("/api/v1/homepage", require("./modules/homepage/homepage.routes"));

// Newsletter
app.use(
  "/api/v1/newsletter",
  require("./modules/newsletter/newsletter.routes")
);

// Tracking
app.use(
  "/api/v1/tracking",
  require("./modules/customers/tracking/tracking.routes")
);

// Payments
app.use(
  "/api/v1/payments",
  require("./modules/customers/payments/payment.routes")
);

// Notifications
app.use(
  "/api/v1/notifications",
  require("./modules/notifications/notification.routes")
);

// Delivery
app.use(
  "/api/v1/delivery",
  require("./modules/delivery/delivery.partner.routes")
);

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

module.exports = app;