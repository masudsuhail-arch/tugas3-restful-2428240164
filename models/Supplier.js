const { Schema, model } = require("mongoose");

const supplierSchema = new Schema(
  {
    nama: { type: String, required: true, trim: true },
    kota: { type: String, required: true, trim: true },
  },
  { timestamps: true, versionKey: false }
);

module.exports = model("Supplier", supplierSchema);
