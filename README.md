# Tugas 3 - RESTful API Toko Mainan + MongoDB

Mas'ud Suhail — 2428240164 — SI5B

## Relasi
- Referencing: `Toy.supplier` menyimpan ID dokumen `Supplier`.
- Embedding: `Toy.ulasan` disimpan di dalam dokumen mainan.

## Menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, isi `MONGODB_URI`.
3. `npm run seed` (menghapus data lama lalu mengisi data contoh)
4. `npm start`

## Endpoint
| Method | Endpoint |
|---|---|
| GET / POST | /suppliers |
| GET / POST | /toys |
| GET / PUT / DELETE | /toys/:id |
| POST | /toys/:id/ulasan |

## Query GET /toys
- Filtering: `?kategoriUsia=4-7&minHarga=100000&maxHarga=200000&nama=lego`
- Pagination: `?page=1&limit=2`
- Sorting: `?sort=-harga`
- Projection: `?fields=nama,harga`
