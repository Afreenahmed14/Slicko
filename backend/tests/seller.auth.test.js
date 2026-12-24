// Requires MONGODB_TEST_URI pointing to a disposable MongoDB database containing "test" in its name.
const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const User = require("../src/modules/users/user.model");
const SellerProfile = require("../src/modules/sellers/seller.model");
const { signAccessToken } = require("../src/utils/tokens");

const suite = process.env.MONGODB_TEST_URI ? describe : describe.skip;
suite("seller application and admin approval", () => {
  const api = "/api/v1";
  const payload = {
    firstName: "Seller", lastName: "One", email: "seller@example.test", password: "password123",
    storeName: "Seller Store", businessType: "individual", contactName: "Seller One", phone: "9876543210",
    address: { line1: "1 Market Road", city: "Bengaluru", state: "Karnataka", postalCode: "560001", country: "India" }
  };
  let sellerUser, sellerToken, adminToken, sellerId;
  const auth = token => ({ Authorization: `Bearer ${token}` });

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_TEST_URI);
    if (!mongoose.connection.name.includes("test")) throw new Error("Refusing to use a non-test database");
    await mongoose.connection.dropDatabase();
  }, 60000);
  afterAll(async () => { if (mongoose.connection.readyState) await mongoose.disconnect(); });

  it("registers a customer account with a pending seller application", async () => {
    const response = await request(app).post(`${api}/seller/auth/register`).send(payload);
    expect(response.status).toBe(201);
    expect(response.body.data.seller.status).toBe("pending");
    sellerId = response.body.data.seller._id;
    sellerUser = await User.findOne({ email: payload.email });
    expect(sellerUser.role).toBe("customer");
    expect(await SellerProfile.countDocuments({ _id: sellerId })).toBe(1);
    expect((await request(app).post(`${api}/seller/auth/login`).send({ email: payload.email, password: payload.password })).status).toBe(403);
  });

  it("allows admin approval and upgrades only the applicant's role", async () => {
    const admin = await User.create({
      firstName: "Admin", email: "admin@example.test",
      passwordHash: await bcrypt.hash("admin-password", 10), role: "admin", isActive: true
    });
    adminToken = signAccessToken(admin);
    const response = await request(app).patch(`${api}/admin/sellers/${sellerId}/approve`).set(auth(adminToken));
    expect(response.status).toBe(200);
    expect(response.body.data.seller.status).toBe("approved");
    sellerUser = await User.findById(sellerUser._id);
    expect(sellerUser.role).toBe("seller");
  });

  it("allows approved seller login and scopes seller routes to that role", async () => {
    const login = await request(app).post(`${api}/seller/auth/login`).send({ email: payload.email, password: payload.password });
    expect(login.status).toBe(200);
    sellerToken = login.body.data.accessToken;
    expect((await request(app).get(`${api}/seller/auth/me`).set(auth(sellerToken))).status).toBe(200);
    expect((await request(app).get(`${api}/admin/dashboard`).set(auth(sellerToken))).status).toBe(403);
  });

  it("rejects duplicate seller applications and prevents non-admin approval", async () => {
    const duplicate = await request(app).post(`${api}/seller/auth/register`).send(payload);
    expect(duplicate.status).toBe(409);
    const forbidden = await request(app).patch(`${api}/admin/sellers/${sellerId}/suspend`).set(auth(sellerToken)).send({ reason: "test" });
    expect(forbidden.status).toBe(403);
  });
});
