const app = require("./app");
const connectDatabase = require("./config/database");
const env = require("./config/env");

let server;
async function start() {
  await connectDatabase();
  server = app.listen(env.PORT, "0.0.0.0", () => console.log(`SLICKO API running on 0.0.0.0:${env.PORT}`));
}
async function shutdown(signal) {
  console.log(`${signal} received. Closing server...`);
  if (server) server.close(async () => {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
    process.exit(0);
  });
  else process.exit(0);
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
start().catch(error => {
  console.error("Failed to start SLICKO API:", error);
  process.exit(1);
});
