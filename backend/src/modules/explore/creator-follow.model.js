const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  follower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true, versionKey: false });
schema.index({ creator: 1, follower: 1 }, { unique: true });
module.exports = mongoose.model("SlickoCreatorFollow", schema);
