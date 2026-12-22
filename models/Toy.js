const { Schema, model } = require("mongoose");

// EMBEDDING: ulasan disimpan di dalam dokumen mainan
const ulasanSchema = new Schema({
  nama: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  komentar: { type: String, default: "" },
});

const toySchema = new Schema(
  {
    nama: { type: String, required: true, trim: true },
    kategoriUsia: { type: String, required: true, trim: true },
    harga: { type: Number, required: true, min: 0 },
    stok: { type: Number, required: true, min: 0 },
    // REFERENCING: hanya menyimpan ID dokumen Supplier
    supplier: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    ulasan: [ulasanSchema],
  },
  { timestamps: true, versionKey: false }
);

module.exports = model("Toy", toySchema);
