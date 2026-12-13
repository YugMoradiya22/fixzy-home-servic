const path = require("path");
const multer = require("multer");
const Media = require("../models/Media");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const guessContentType = (filename = "") => {
  const ext = path.extname(filename).toLowerCase();
  return MIME_BY_EXT[ext] || "image/jpeg";
};

/**
 * Stores an uploaded multer memory file in MongoDB Atlas Media collection.
 */
const saveUploadedMedia = async (file) => {
  if (!file) return "";
  const filename = `${Date.now()}-${path.basename(file.originalname)}`;
  await Media.create({
    filename,
    contentType: file.mimetype || guessContentType(filename),
    data: file.buffer,
    size: file.size || file.buffer.length,
  });
  return filename;
};

/**
 * Deletes a stored image from MongoDB Atlas Media collection.
 */
const deleteMedia = async (filename) => {
  if (!filename || /^https?:\/\//i.test(filename)) return;
  await Media.deleteOne({ filename });
};

module.exports = {
  upload,
  guessContentType,
  saveUploadedMedia,
  deleteMedia,
};
