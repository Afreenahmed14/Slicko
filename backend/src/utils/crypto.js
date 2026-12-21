const crypto = require("crypto");
const hmac = (secret, value) => crypto.createHmac("sha256", secret).update(value).digest("hex");
function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
module.exports = { hmac, safeEqual };
