require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./db");
const Toy = require("./models/Toy");
const Supplier = require("./models/Supplier");

const app = express();
const NPM = "2428240164";
const FIELDS = ["nama", "kategoriUsia", "harga", "stok", "supplier", "ulasan", "createdAt", "updatedAt"];
app.use(cors());
app.use(express.json());

const fail = (status, message) => Object.assign(new Error(message), { status });
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw fail(400, "ID tidak valid");
};
const found = (doc, label) => {
  if (!doc) throw fail(404, `${label} tidak ditemukan`);
  return doc;
};
const toyData = async (body = {}) => {
  const { nama, kategoriUsia, harga, stok, supplier } = body;
  if ([nama, kategoriUsia, harga, stok, supplier].some((v) => v === undefined || v === "")) {
    throw fail(400, "Wajib isi nama, kategoriUsia, harga, stok, dan supplier");
  }
  checkId(supplier);
  if (!(await Supplier.exists({ _id: supplier }))) throw fail(400, "Supplier tidak terdaftar");
  return { nama, kategoriUsia, harga, stok, supplier };
};

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    npm: NPM,
    topik: "Toko Mainan",
    contoh: "/toys?kategoriUsia=4-7&minHarga=100000&sort=-harga&page=1&limit=2&fields=nama,harga",
  });
});

app.use(wrap(async (req, res, next) => {
  await connectDB();
  next();
}));

app.get("/suppliers", wrap(async (req, res) => {
  res.json({ npm: NPM, data: await Supplier.find() });
}));

app.post("/suppliers", wrap(async (req, res) => {
  const { nama, kota } = req.body || {};
  res.status(201).json({ npm: NPM, data: await Supplier.create({ nama, kota }) });
}));

// FILTERING, SORTING, PAGINATION, PROJECTION
app.get("/toys", wrap(async (req, res) => {
  const { kategoriUsia, nama, minHarga, maxHarga, sort = "nama", fields } = req.query;
  const filter = {};
  if (kategoriUsia) filter.kategoriUsia = String(kategoriUsia);
  if (nama) {
    const aman = String(nama).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.nama = { $regex: aman, $options: "i" };
  }
  for (const [key, op, val] of [["minHarga", "$gte", minHarga], ["maxHarga", "$lte", maxHarga]]) {
    if (val === undefined) continue;
    if (val === "" || Number.isNaN(Number(val))) throw fail(400, `${key} harus angka`);
    filter.harga = { ...filter.harga, [op]: Number(val) };
  }

  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw fail(400, "page minimal 1 dan limit 1-100");
  }

  const sortBy = String(sort);
  if (!FIELDS.includes(sortBy.replace(/^-/, ""))) throw fail(400, "Field sort tidak dikenal");

  const select = fields ? String(fields).split(",") : [];
  if (select.some((f) => !FIELDS.includes(f))) throw fail(400, "Field projection tidak dikenal");

  let query = Toy.find(filter)
    .sort({ [sortBy.replace(/^-/, "")]: sortBy.startsWith("-") ? -1 : 1, _id: 1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .select(select.join(" "));
  if (!fields || select.includes("supplier")) query = query.populate("supplier", "nama kota");

  const [data, total] = await Promise.all([query, Toy.countDocuments(filter)]);
  res.json({ npm: NPM, page, limit, total, totalPages: Math.ceil(total / limit), data });
}));

app.get("/toys/:id", wrap(async (req, res) => {
  checkId(req.params.id);
  const toy = await Toy.findById(req.params.id).populate("supplier", "nama kota");
  res.json({ npm: NPM, data: found(toy, "Mainan") });
}));

app.post("/toys", wrap(async (req, res) => {
  const toy = await Toy.create(await toyData(req.body));
  res.status(201).json({ message: "Mainan berhasil ditambahkan", npm: NPM, data: toy });
}));

app.put("/toys/:id", wrap(async (req, res) => {
  checkId(req.params.id);
  const data = await toyData(req.body);
  const toy = await Toy.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  res.json({ message: "Mainan berhasil diperbarui", npm: NPM, data: found(toy, "Mainan") });
}));

app.delete("/toys/:id", wrap(async (req, res) => {
  checkId(req.params.id);
  const toy = await Toy.findByIdAndDelete(req.params.id);
  res.json({ message: "Mainan berhasil dihapus", npm: NPM, data: found(toy, "Mainan") });
}));

// EMBEDDING: tambah ulasan ke dalam dokumen mainan
app.post("/toys/:id/ulasan", wrap(async (req, res) => {
  checkId(req.params.id);
  const toy = found(await Toy.findById(req.params.id), "Mainan");
  const { nama, rating, komentar } = req.body || {};
  toy.ulasan.push({ nama, rating, komentar });
  await toy.save();
  res.status(201).json({ message: "Ulasan ditambahkan", npm: NPM, data: toy });
}));

app.use((req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan", npm: NPM }));

app.use((err, req, res, next) => {
  const bad = err.name === "ValidationError" || err.name === "CastError";
  const status = err.status || (bad ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Kesalahan server" : err.message, npm: NPM });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
module.exports = app;
