const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../modules/users/user.model");
const ApiError = require("../utils/apiError");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) throw new ApiError(401, "Authentication required");
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET, { issuer: "slicko-api", audience: "slicko-client" });
  } catch {
    throw new ApiError(401, "Invalid or expired access token");
  }
  // const user = await User.findById(payload.sub).select("-passwordHash -refreshSessions.tokenHash");
  const user = await User.findById(payload.sub).select("-passwordHash");
  if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion) {
    throw new ApiError(401, "Session is no longer valid");
  }
  req.user = user;
  next();
});
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new ApiError(403, "You do not have permission"));
  next();
};
module.exports = { protect, authorize };
