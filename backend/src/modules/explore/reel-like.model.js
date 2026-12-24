const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  reel: { type: mongoose.Schema.Types.ObjectId, ref: "SlickoReel", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true, versionKey: false });
schema.index({ reel: 1, user: 1 }, { unique: true });
module.exports = mongoose.model("SlickoReelLike", schema);
