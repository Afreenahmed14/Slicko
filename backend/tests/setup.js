// Set before the app loads so a local .env can never point tests at a real database or provider.
Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: process.env.MONGODB_TEST_URI || "mongodb://127.0.0.1:27017/slicko_test",
  JWT_ACCESS_SECRET: "a".repeat(40), JWT_REFRESH_SECRET: "b".repeat(40),
  BCRYPT_SALT_ROUNDS: "10", FLAT_DELIVERY_FEE: "50",
  SMTP_URL: "", MAIL_FROM: "", PASSWORD_RESET_URL: "", QR_SIGNING_SECRET: "",
  RAZORPAY_KEY_ID: "", RAZORPAY_KEY_SECRET: "",
  RAZORPAY_WEBHOOK_SECRET: "rzp-test-secret", COURIER_WEBHOOK_SECRET: "courier-test-secret",
  CLOUDINARY_CLOUD_NAME: "", CLOUDINARY_API_KEY: "", CLOUDINARY_API_SECRET: ""
});
