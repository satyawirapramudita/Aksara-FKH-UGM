# Test & Verification Notes

Tanggal pemeriksaan paket: 9 Desember 2026.

## Pemeriksaan yang berhasil dilakukan di lingkungan pembuatan paket

| Pemeriksaan | Hasil |
|---|---|
| Transpilasi sintaks TypeScript/TSX menggunakan TypeScript compiler API | 89 file diperiksa, 0 diagnostic sintaks |
| Resolusi seluruh relative import yang ditemukan | 0 import lokal yang hilang |
| Eksekusi `database/schema.sql` pada SQLite | Berhasil |
| Jumlah tabel skema | 17 tabel |
| `PRAGMA foreign_key_check` pada database awal | Tidak ada pelanggaran |
| Pemeriksaan sintaks SQL insert listing dan seed | Lolos uji placeholder/query pada SQLite |
| Query katalog publik | Berhasil dijalankan terhadap skema uji |
| Database SQLite bawaan | `integrity_check` = `ok`; foreign-key check bersih |

## Yang belum dapat diverifikasi

`npm install`, `npm run typecheck`, dan `npm run build` belum berhasil dijalankan pada lingkungan pembuatan paket karena koneksi ke npm registry tidak tersedia (`EAI_AGAIN registry.npmjs.org`). Akibatnya dependency aplikasi belum terpasang dan tidak ada klaim bahwa production build atau runtime end-to-end sudah lulus.

Pengujian berikut tetap wajib dilakukan pada komputer lokal setelah dependency terpasang:

1. `npm install`
2. `npm run db:init`
3. `npm run db:seed`
4. `npm run typecheck`
5. `npm run build`
6. `npm run dev` dan ikuti `README.md` bagian Testing Checklist.

## Catatan data

Dua listing dagang contoh (pedet dan complete feed) yang dibuat oleh seed diberi flag DEMO dan tidak mewakili stok aktual. Dua entri teknologi penelitian adalah showcase riset yang bersumber dari proposal, bukan bukti bahwa produk tersedia untuk dibeli. Foto alat masih berupa ilustrasi dan status komersialisasi tetap nonaktif. Nama pemilik, nomor kontak, harga, stok, spesifikasi komersial, foto aktual, dan tautan marketplace harus diverifikasi oleh pengurus/tim FKH sebelum dipublikasikan atau diaktifkan.
