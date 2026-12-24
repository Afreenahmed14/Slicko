
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, ".env")
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const env = require("./src/config/env");
const User = require("./src/modules/users/user.model");

async function main() {
  const firstName = (process.env.ADMIN_FIRST_NAME || "").trim();
  const lastName = (process.env.ADMIN_LAST_NAME || "").trim();
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";

  if (!firstName || !email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error("Enter a valid admin name and email.");
  }

  if (password.length < 12) {
    throw new Error("Admin password must be at least 12 characters.");
  }

  await mongoose.connect(env.MONGODB_URI);

  const existingAdmin = await User.findOne({ role: "admin" })
    .select("_id email");

  if (existingAdmin) {
    throw new Error(
      `An admin already exists: ${existingAdmin.email}`
    );
  }

  const existingUser = await User.findOne({ email }).select("_id");

  if (existingUser) {
    throw new Error(
      "This email already exists. Choose a different email."
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    env.BCRYPT_SALT_ROUNDS
  );

  const admin = await User.create({
    firstName,
    lastName,
    email,
    passwordHash,
    role: "admin",
    isActive: true,
    isEmailVerified: true
  });

  console.log("\nSLICKO ADMIN CREATED SUCCESSFULLY");
  console.log("Email:", admin.email);
  console.log("Admin ID:", admin._id);
  console.log("Role:", admin.role);
}

main()
  .catch((error) => {
    console.error("\nADMIN SETUP FAILED:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
