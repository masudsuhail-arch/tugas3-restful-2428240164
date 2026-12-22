const mongoose = require("mongoose");

let promise; // dipakai ulang agar serverless Vercel tidak membuka koneksi baru terus

module.exports = function connectDB() {
  if (!promise) {
    if (!process.env.MONGODB_URI) return Promise.reject(new Error("MONGODB_URI belum diisi"));
    promise = mongoose.connect(process.env.MONGODB_URI).catch((err) => {
      promise = null;
      throw err;
    });
  }
  return promise;
};
