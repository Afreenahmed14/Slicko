const env = require("../../../config/env");
const ApiError = require("../../../utils/apiError");

const isConfigured = () => Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);

async function call(path, options = {}) {
  if (!isConfigured()) throw new ApiError(503, "Online payment is not configured");
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    ...options,
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`).toString("base64")}`
    }
  });
  if (!response.ok) throw new ApiError(502, "Payment gateway request failed");
  return response.json();
}

module.exports = {
  isConfigured,
  createOrder: data => call("/orders", { method: "POST", body: JSON.stringify(data) }),
  fetchPayment: id => call(`/payments/${encodeURIComponent(id)}`)
};
