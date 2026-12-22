require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./db");
const Toy = require("./models/Toy");
const Supplier = require("./models/Supplier");

(async () => {
  await connectDB();
  await Promise.all([Toy.deleteMany(), Supplier.deleteMany()]);
  const [a, b] = await Supplier.create([
    { nama: "CV Ceria Anak", kota: "Palembang" },
    { nama: "PT Mainan Nusantara", kota: "Jakarta" },
  ]);
  const data = [
    ["Lego Classic", "4-7", 250000, 10, a],
    ["Hot Wheels Track", "6+", 150000, 5, b],
    ["Boneka Edukasi", "4-7", 120000, 8, a],
    ["Puzzle Kayu", "4-7", 85000, 12, b],
    ["Robot Mekanik", "8+", 185000, 7, b],
  ];
  await Toy.create(
    data.map(([nama, kategoriUsia, harga, stok, s]) => ({ nama, kategoriUsia, harga, stok, supplier: s._id }))
  );
  console.log("Data awal berhasil dimasukkan");
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
