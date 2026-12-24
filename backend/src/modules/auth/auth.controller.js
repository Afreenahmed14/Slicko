const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const mailer = require("../../utils/mailer");
const User = require("../users/user.model");
const env = require("../../config/env");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const { signAccessToken, signRefreshToken, hashToken, newSessionId } = require("../../utils/tokens");

const cookieOptions = () => ({
  httpOnly: true, secure: env.NODE_ENV === "production", sameSite: "lax",
  path: "/api/v1/auth", maxAge: 7 * 24 * 60 * 60 * 1000
});
function setRefreshCookie(res, token) { res.cookie("slicko_refresh", token, cookieOptions()); }
function clearRefreshCookie(res) { res.clearCookie("slicko_refresh", { ...cookieOptions(), maxAge: undefined }); }
function refreshExpiry() { return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); }
async function issueSession(user, req, res) {
  const sessionId = newSessionId();
  const refreshToken = signRefreshToken(user, sessionId);
  user.refreshSessions.push({
    sessionId, tokenHash: hashToken(refreshToken), expiresAt: refreshExpiry(),
    userAgent: req.get("user-agent") || ""
  });
  await user.save();
  setRefreshCookie(res, refreshToken);
  return { accessToken: signAccessToken(user), refreshToken, user };
}
const register = asyncHandler(async (req, res) => {
  const { firstName, lastName = "", email, phone = "", password } = req.body;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, "An account with this email already exists");
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  const user = await User.create({ firstName, lastName, email, phone, passwordHash, role: "customer" });
  const session = await issueSession(user, req, res);
  res.status(201).json({ success: true, message: "Account created", data: session });
});
const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase(), role: { $in: ["customer", "delivery", "admin", "support"] } }).select("+passwordHash +refreshSessions");
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) throw new ApiError(401, "Invalid email or password");
  if (!user.isActive) throw new ApiError(403, "This account is inactive");
  const session = await issueSession(user, req, res);
  res.json({ success: true, message: "Login successful", data: session });
});
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.slicko_refresh || req.body?.refreshToken;
  if (!token) throw new ApiError(401, "Refresh session not found");
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_REFRESH_SECRET, { issuer: "slicko-api", audience: "slicko-client" });
  } catch { clearRefreshCookie(res); throw new ApiError(401, "Refresh session expired or invalid"); }
  const user = await User.findById(payload.sub).select("+refreshSessions");
  if (!user || !user.isActive || user.tokenVersion !== payload.tokenVersion) {
    clearRefreshCookie(res); throw new ApiError(401, "Refresh session is no longer valid");
  }
  const session = user.refreshSessions.find(s => s.sessionId === payload.sid);
  if (!session || session.tokenHash !== hashToken(token) || session.expiresAt <= new Date()) {
    user.refreshSessions = user.refreshSessions.filter(s => s.sessionId !== payload.sid);
    await user.save(); clearRefreshCookie(res); throw new ApiError(401, "Refresh token has already been used or expired");
  }
  user.refreshSessions = user.refreshSessions.filter(s => s.sessionId !== payload.sid);
  const next = await issueSession(user, req, res);
  res.json({ success: true, message: "Session refreshed", data: next });
});
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies.slicko_refresh || req.body?.refreshToken;
  if (token) {
    try {
      const payload = jwt.verify(token, env.JWT_REFRESH_SECRET, { issuer: "slicko-api", audience: "slicko-client" });
      const user = await User.findById(payload.sub).select("+refreshSessions");
      if (user) {
        user.refreshSessions = user.refreshSessions.filter(s => s.sessionId !== payload.sid);
        await user.save();
      }
    } catch { /* logout remains idempotent */ }
  }
  clearRefreshCookie(res);
  res.json({ success: true, message: "Logged out" });
});
const logoutAll = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("+refreshSessions");
  user.refreshSessions = [];
  user.tokenVersion += 1;
  await user.save();
  clearRefreshCookie(res);
  res.json({ success: true, message: "All sessions logged out" });
});
const forgotPassword = asyncHandler(async (req, res) => {
  if (!mailer.isConfigured()) throw new ApiError(503, "Password recovery email is not configured");
  const user = await User.findOne({ email: req.validated.body.email.toLowerCase(), isActive: true });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await User.updateOne({ _id: user._id }, { $set: { passwordResetTokenHash: hashToken(token), passwordResetExpiresAt: new Date(Date.now() + 30 * 60 * 1000) } });
    // Not awaited, so response timing does not reveal whether the account exists.
    mailer.sendPasswordReset(user.email, token).catch(error => console.error("Password reset email failed:", error.message));
  }
  res.json({ success: true, message: "If an account exists for this email, a reset link has been sent" });
});
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.validated.body;
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  // Single atomic update makes the token one-time use.
  const user = await User.findOneAndUpdate(
    { passwordResetTokenHash: hashToken(token), passwordResetExpiresAt: { $gt: new Date() }, isActive: true },
    { $set: { passwordHash, refreshSessions: [] }, $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 }, $inc: { tokenVersion: 1 } });
  if (!user) throw new ApiError(400, "Reset link is invalid or has expired");
  clearRefreshCookie(res);
  res.json({ success: true, message: "Password reset. Please log in." });
});
module.exports = { forgotPassword, resetPassword, register, login, refresh, logout, logoutAll, issueSession };
