require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../modules/users/user.model");

const email = (process.argv[2] || "").trim().toLowerCase();

if (!email) {
  console.error("Usage: node src/scripts/makeAdmin.js user@example.com");
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { role: "admin" } },
      { new: true }
    );
    if (!user) {
      console.error(`No user found with email: ${email}`);
      process.exit(1);
    }
    console.log(`Done: ${user.email} is now role "${user.role}"`);
    process.exit(0);
  } catch (error) {
    console.error("Failed:", error.message);
    process.exit(1);
  }
})();