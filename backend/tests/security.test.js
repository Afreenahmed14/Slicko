const request = require("supertest");
const app = require("../src/app");
const User = require("../src/modules/users/user.model");
const { signAccessToken } = require("../src/utils/tokens");
const { hmac } = require("../src/utils/crypto");
const rules = require("../src/modules/customers/tracking/tracking.rules");

const asRole = role => {
  const user = new User({ firstName: "T", email: `${role}@x.test`, passwordHash: "x", role });
  jest.spyOn(User, "findById").mockReturnValue({ select: async () => user });
  return `Bearer ${signAccessToken(user)}`;
};
afterEach(() => jest.restoreAllMocks());

describe("customer routes require authentication", () => {
  it.each([
    ["get", "/api/v1/cart"], ["get", "/api/v1/wishlist"], ["get", "/api/v1/orders"],
    ["get", "/api/v1/orders/checkout/summary"], ["get", "/api/v1/returns/my"],
    ["get", "/api/v1/notifications"], ["get", "/api/v1/products/recommended"],
    ["get", `/api/v1/tracking/orders/${"a".repeat(24)}`], ["post", "/api/v1/tracking/scan"],
    ["post", `/api/v1/payments/orders/${"a".repeat(24)}/verify`], ["post", "/api/v1/users/me/password"]
  ])("%s %s", async (method, url) => {
    expect((await request(app)[method](url)).status).toBe(401);
  });
});

describe("QR scanning", () => {
  const body = qr => ({ qr, eventId: "event-0001", status: "picked_up", location: "Hyderabad hub" });

  it("refuses a customer even with a genuine QR", async () => {
    const res = await request(app).post("/api/v1/tracking/scan").set("Authorization", asRole("customer"))
      .send(body(rules.qrPayload("SLT123456")));
    expect(res.status).toBe(403);
  });
  it("refuses a forged QR from a delivery account", async () => {
    const res = await request(app).post("/api/v1/tracking/scan").set("Authorization", asRole("delivery"))
      .send(body("SLICKO.SLT123456.deadbeef"));
    expect(res.status).toBe(400);
  });
  it("round-trips a genuine QR", () => {
    expect(rules.readQr(rules.qrPayload("SLT123456"))).toBe("SLT123456");
  });
});

describe("checkpoint rules", () => {
  const at = new Date("2026-01-01T10:00:00Z");
  const shipment = { status: "picked_up", events: [{ eventId: "e1", status: "picked_up", location: "Hub", occurredAt: at }] };
  const event = over => ({ eventId: "e2", status: "in_transit", location: "Hub 2", occurredAt: new Date(at.getTime() + 1000), ...over });

  it("applies a valid step", () => expect(rules.checkEvent(shipment, event())).toBe("apply"));
  it("ignores repeated ids and repeated scans", () => {
    expect(rules.checkEvent(shipment, event({ eventId: "e1" }))).toBe("duplicate");
    expect(rules.checkEvent(shipment, event({ status: "picked_up", location: "hub" }))).toBe("duplicate");
  });
  it("rejects skipped steps and older events", () => {
    expect(() => rules.checkEvent(shipment, event({ status: "delivered" }))).toThrow("cannot move");
    expect(() => rules.checkEvent(shipment, event({ occurredAt: new Date(at.getTime() - 1000) }))).toThrow("older");
  });
});

describe("webhooks and unconfigured services", () => {
  it("rejects an unsigned courier event", async () => {
    const res = await request(app).post("/api/v1/webhooks/courier").send({ trackingNumber: "SLT1" });
    expect(res.status).toBe(401);
  });
  it("accepts a correct courier signature, then validates the body", async () => {
    const raw = JSON.stringify({ trackingNumber: "SLT123456" });
    const ts = String(Math.floor(Date.now() / 1000));
    const res = await request(app).post("/api/v1/webhooks/courier").set("Content-Type", "application/json")
      .set("x-slicko-timestamp", ts).set("x-slicko-signature", hmac("courier-test-secret", `${ts}.${raw}`)).send(raw);
    expect(res.status).toBe(400);
  });
  it("rejects a bad Razorpay signature and accepts a good one", async () => {
    const raw = JSON.stringify({ event: "ping" });
    const send = sig => request(app).post("/api/v1/webhooks/razorpay").set("Content-Type", "application/json")
      .set("x-razorpay-signature", sig).send(raw);
    expect((await send("bad")).status).toBe(401);
    expect((await send(hmac("rzp-test-secret", raw))).status).toBe(200);
  });
  it("reports password recovery as unavailable without email settings", async () => {
    const res = await request(app).post("/api/v1/auth/forgot-password").send({ email: "a@b.test" });
    expect(res.status).toBe(503);
  });
  it("refuses an online order when the gateway is not configured", async () => {
    const res = await request(app).post("/api/v1/orders").set("Authorization", asRole("customer"))
      .send({ addressId: "a".repeat(24), paymentMethod: "online" });
    expect(res.status).toBe(503);
  });
});

describe("seller and admin role boundaries", () => {
  it("blocks customer tokens from seller product and order routes", async () => {
    const token = asRole("customer");
    expect((await request(app).get("/api/v1/seller/products").set("Authorization", token)).status).toBe(403);
    expect((await request(app).get("/api/v1/seller/orders").set("Authorization", token)).status).toBe(403);
  });

  it("blocks seller tokens from admin dashboards and moderation routes", async () => {
    const token = asRole("seller");
    expect((await request(app).get("/api/v1/admin/dashboard").set("Authorization", token)).status).toBe(403);
    expect((await request(app).get("/api/v1/admin/sellers").set("Authorization", token)).status).toBe(403);
  });

  it("blocks seller tokens from customer cart and order routes", async () => {
    const token = asRole("seller");
    expect((await request(app).get("/api/v1/cart").set("Authorization", token)).status).toBe(403);
    expect((await request(app).get("/api/v1/orders").set("Authorization", token)).status).toBe(403);
  });

  it("requires authentication for seller and admin routes", async () => {
    expect((await request(app).get("/api/v1/seller/products")).status).toBe(401);
    expect((await request(app).get("/api/v1/admin/dashboard")).status).toBe(401);
  });
});
