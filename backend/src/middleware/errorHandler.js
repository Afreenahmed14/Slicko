const env = require("../config/env");
module.exports = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  if (err.code === 11000) { status = 409; message = "A record with this value already exists"; }
  if (err.name === "ValidationError") { status = 400; message = "Database validation failed"; }
  if (err.name === "CastError") { status = 400; message = "Invalid resource identifier"; }
  const body = { success: false, message };
  if (err.details) body.details = err.details;
  if (env.NODE_ENV !== "production" && status >= 500) body.stack = err.stack;
  res.status(status).json(body);
};
