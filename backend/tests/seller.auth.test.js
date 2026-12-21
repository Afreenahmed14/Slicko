// Requires MONGODB_TEST_URI pointing to a disposable MongoDB database containing "test" in its name.
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const User = require("../src/modules/users/user.model");
const SellerProfile = require("../src/modules/sellers/seller.model");

const suite = process.env.MONGODB_TEST_URI ? describe : describe.skip;
suite("seller authentication", () => {
  const api = "/api/v1";
  const payload = {
    firstName: "Seller", lastName: "One", email: "seller@example.test", password: "password123",
    storeName: "Seller Store", businessType: "individual", contactName: "Seller One", phone: "9876543210",
    address: { line1: "1 Market Road", city: "Bengaluru", state: "Karnataka", postalCode: "560001", country: "India" }
  };
  let sellerToken;
  const auth = token => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
    if (!mongoose.connection.name.includes("test")) throw new Error("Refusing to use a non-test database");
    await mongoose.connection.dropDatabase();
  }, 60000);
  afterAll(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });

  it("registers an active seller and issues a session", async () => {
    const response = await request(app).post(`${api}/seller/auth/register`).send(payload);
    expect(response.status).toBe(201);
    expect(response.body.data.user.role).toBe("seller");
    expect(response.body.data.seller.status).toBe("active");
    expect(response.body.data.accessToken).toBeTruthy();
    sellerToken = response.body.data.accessToken;
    expect(await User.countDocuments({ email: payload.email, role: "seller" })).toBe(1);
    expect(await SellerProfile.countDocuments({ storeName: payload.storeName })).toBe(1);
  });

  it("prevents the seller from using customer login", async () => {
    expect((await request(app).post(`${api}/auth/login`).send({ email: payload.email, password: payload.password })).status).toBe(401);
    expect((await request(app).post(`${api}/seller/auth/login`).send({ email: payload.email, password: payload.password })).status).toBe(200);
  });

  it("returns the seller profile only to an authenticated seller", async () => {
    expect((await request(app).get(`${api}/seller/auth/me`).set(auth(sellerToken))).status).toBe(200);
    expect((await request(app).get(`${api}/seller/auth/me`)).status).toBe(401);
  });

  it("allows an authenticated seller to read and update only their store profile", async () => {
    const before = await request(app).get(`${api}/seller/auth/store`).set(auth(sellerToken));
    expect(before.status).toBe(200);
    expect(before.body.data.store.storeName).toBe(payload.storeName);

    const updated = await request(app).patch(`${api}/seller/auth/store`).set(auth(sellerToken)).send({
      storeName: "Updated Seller Store",
      address: { city: "Mysuru", postalCode: "570001" }
    });
    expect(updated.status).toBe(200);
    expect(updated.body.data.store.storeName).toBe("Updated Seller Store");
    expect(updated.body.data.store.address.city).toBe("Mysuru");
    expect(updated.body.data.store.address.line1).toBe(payload.address.line1);
  });

  it("requires seller authentication and blocks protected store fields", async () => {
    expect((await request(app).get(`${api}/seller/auth/store`)).status).toBe(401);
    const forbidden = await request(app).patch(`${api}/seller/auth/store`).set(auth(sellerToken)).send({ status: "suspended" });
    expect(forbidden.status).toBe(400);
  });

  it("rejects duplicate seller registration", async () => {
    expect((await request(app).post(`${api}/seller/auth/register`).send(payload)).status).toBe(409);
  });
});
