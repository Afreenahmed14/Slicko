const Notification = require("./notification.model");

// Upsert on (user, key) so retries never create duplicates (a duplicate-key error would abort a transaction).
module.exports = function notify({ user, key, ...data }, session = null) {
  return Notification.updateOne({ user, key }, { $setOnInsert: data }, { upsert: true, session });
};
