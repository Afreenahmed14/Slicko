const multer = require("multer");
const ApiError = require("../utils/apiError");

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8
  },
  fileFilter(_req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(new ApiError(400, "Only JPG, PNG, WEBP and AVIF images are allowed"));
    }
    callback(null, true);
  }
});

module.exports = upload;
