const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const env = require("../config/env");

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role, tokenVersion: user.tokenVersion }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: "slicko-api",
    audience: "slicko-client"
  });
}
function signRefreshToken(user, sessionId) {
  return jwt.sign({ sub: user.id, sid: sessionId, tokenVersion: user.tokenVersion, type: "refresh" },
    env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN, issuer: "slicko-api", audience: "slicko-client" });
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function newSessionId() {
  return crypto.randomUUID();
}
module.exports = { signAccessToken, signRefreshToken, hashToken, newSessionId };
