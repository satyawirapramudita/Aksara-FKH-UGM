# Banyurejo Livestock Hub

Aplikasi web untuk showcase penelitian Aksara Peduli FKH UGM dan pemasaran digital produk kelompok ternak Sedyo Makmur serta Sedyo Manunggal.

> **Status:** MVP source package / local development. Paket ini berisi frontend Next.js, API backend, skema database SQLite, seed data, serta dokumentasi. Integrasi Google OAuth, Gemini, dan Cloudflare R2 bersifat opsional dan memerlukan konfigurasi kredensial milik pengelola. Aplikasi belum diklaim sebagai sistem produksi yang sudah diaudit atau bebas bug.

## 1. Gambaran fitur

### Website publik
- Beranda bergaya editorial agriculture mengikuti hasil Google Stitch.
- Bahasa Indonesia dan English melalui `/id` dan `/en`.
- Profil Program Aksara Peduli, tim, kelompok mitra, inovasi, kegiatan, kontak, dan privasi.
- Katalog produk dengan pencarian, filter kategori/kelompok/status, detail Pedet/Sapi dan Complete Feed.
- Detail inovasi Tali Medis dan Alat Bantu Deteksi Estrus & IB.
- Tautan WhatsApp pemilik, Shopee, Tokopedia, dan pre-order melalui endpoint redirect yang mencatat klik.
- Halaman publik tidak menyediakan keranjang, checkout, pembayaran, atau perhitungan pengiriman.

### Portal penjual
- Registrasi email/kata sandi dengan nomor WhatsApp aktif dan pilihan kelompok.
- Login menggunakan email atau WhatsApp yang sudah diverifikasi admin.
- Google OAuth opsional; akun Google baru melengkapi WhatsApp dan kelompok pada halaman onboarding.
- Status akun menunggu persetujuan admin.
- Listing Pedet/Sapi atau Complete Feed melalui formulir bertahap.
- Draft lokal, pratinjau foto, kompresi gambar menjadi WebP, dan upload.
- Listing baru dan revisi konten masuk antrean moderasi.
- Toggle satu sentuhan `Tersedia` / `Terjual` atau `Stok Habis` tanpa review ulang.
- Informasi owner/contact disimpan terpisah; kontak ternak tidak aktif sebelum admin memverifikasi persetujuan dan detail pemilik.

### Portal admin
- Ringkasan akun, produk, review, kunjungan, dan klik keluar.
- Persetujuan/penolakan/penangguhan akun penjual dan penetapan kelompok.
- Verifikasi WhatsApp penjual secara manual.
- Antrean moderasi produk, permintaan revisi, persetujuan, dan penolakan.
- Form review bilingual; terjemahan ID → EN melalui Gemini jika API key tersedia, atau edit manual.
- CMS untuk konten `about-program`, `sedyo-makmur`, `sedyo-manunggal`, `banyurejo`, `research`, dan `contact`.
- Pengaturan kontak dan status komersialisasi yang hanya dapat diubah super-admin serta membutuhkan referensi persetujuan tertulis.
- Analitik page view, unique visitor (berdasarkan ID anonim yang di-hash server), product-detail views, outbound click, dan status database/storage/integrasi.

## 2. Teknologi

- Next.js 15 App Router + React 19 + TypeScript
- Tailwind CSS 3 + custom CSS design tokens
- Backend: Next.js Route Handlers
- Database local-first: SQLite melalui `better-sqlite3`
- Authentication: password hash bcryptjs + JWT session cookie (jose)
- Validation: Zod
- Image processing: Sharp → WebP
- Optional object storage: Cloudflare R2 (S3-compatible)
- Optional translation: Google Gemini API
- Optional login provider: Google OAuth 2.0

### Catatan deployment
SQLite cocok untuk pengembangan lokal, demonstrasi, dan deployment satu instance dengan disk persisten. Untuk banyak instance, trafik tinggi, atau kebutuhan availability yang lebih kuat, migrasikan persistence ke PostgreSQL (misalnya Supabase) dan terapkan Row-Level Security berdasarkan `database/POSTGRES_RLS_REFERENCE.sql`. RLS PostgreSQL tersebut adalah referensi migrasi, **bukan** kebijakan yang sedang dieksekusi oleh adapter SQLite lokal.

## 3. Persyaratan lokal

- Node.js 20.11+ (disarankan Node.js 22 LTS)
- npm 10+
- Git (opsional)
- Build tools native bila `better-sqlite3` tidak memperoleh prebuilt binary untuk sistem operasi yang dipakai.

## 4. Menjalankan aplikasi

Di folder proyek:

```bash
cp .env.example .env.local
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Edit `.env.local`. Minimal, isi `JWT_SECRET` dengan secret acak panjang (minimal 32 karakter), misalnya hasil `openssl rand -base64 48`.

Pada Windows, kamu juga dapat menjalankan `setup.ps1` dari PowerShell (perintahnya setara dengan langkah berikut). Pada macOS/Linux, gunakan `./setup.sh`.

Kemudian:

```bash
npm install
npm run db:init
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`.

`database/banyurejo.sqlite` disertakan sebagai database awal berisi skema, kelompok mitra, kategori, dan pengaturan dasar. `npm run db:seed` menambahkan akun demo, dua listing contoh (pedet/feed) yang diberi penanda DEMO, dua entri showcase teknologi penelitian, foto ilustrasi, dan satu aktivitas contoh. Data listing DEMO bukan stok aktual; dua entri teknologi adalah showcase riset dan tidak dapat dibeli/pre-order sebelum persetujuan komersialisasi diaktifkan super-admin.

### Akun demo setelah `npm run db:seed`

| Role | Login | Password |
|---|---|---|
| Admin | `admin@banyurejo.local` | `DemoAdmin123!` |
| Super Admin | `root@banyurejo.local` | `DemoRoot123!` |
| Seller | `seller@banyurejo.local` | `DemoSeller123!` |
| Pending Seller | `pending@banyurejo.local` | `DemoPending123!` |

Akun demo hanya untuk local development. Hapus atau ganti password akun demo sebelum deployment yang dapat diakses publik. Untuk mencoba login dengan nomor WhatsApp, admin perlu lebih dahulu menambahkan/memverifikasi nomor akun melalui halaman Verifikasi Penjual.

## 5. Environment variables

| Variable | Required | Fungsi |
|---|---:|---|
| `DATABASE_PATH` | Tidak | Lokasi file SQLite. Default `./database/banyurejo.sqlite`. |
| `JWT_SECRET` | Wajib untuk deployment | Secret penandatangan cookie session. Jangan gunakan fallback development pada production. |
| `APP_URL` | Disarankan | Origin publik untuk URL OAuth dan redirect. |
| `DEFAULT_ADMIN_EMAIL` | Tidak | Email akun admin demo yang dibuat oleh seed. |
| `DEFAULT_ADMIN_PASSWORD` | Tidak | Password akun admin demo. Ubah sebelum menjalankan seed pada environment non-demo. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Opsional | Google OAuth 2.0. Redirect URI: `${APP_URL}/api/auth/google/callback`. |
| `GEMINI_API_KEY` | Opsional | AI translation di admin review. Tanpa key, terjemahan diisi manual. |
| `GEMINI_MODEL` | Opsional | Default `gemini-2.0-flash`. Sesuaikan model yang tersedia pada akun/proyek. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL` | Opsional | Cloudflare R2. Jika tidak lengkap, upload disimpan di `public/uploads`. |

WhatsApp OTP provider tidak dipasang. Verifikasi nomor dilakukan manual oleh admin; login dengan nomor hanya aktif setelah flag verifikasi di database dinyalakan oleh admin.

## 6. Perintah pengembangan

```bash
npm run dev        # development server
npm run typecheck  # TypeScript type check (setelah dependency terpasang)
npm run build      # production build
npm run start      # production server lokal
npm run db:init    # inisialisasi/upgrade skema SQLite
npm run db:seed    # seed idempotent untuk akun dan data demonstrasi
npm run db:reset   # reset file database lokal dan seed ulang
```

Jangan menjalankan `db:reset` pada database yang sudah berisi data penting. Script ini dimaksudkan untuk local demo dan akan mengganti database lokal.

## 7. Peta route

### Public
- `/id`, `/en`
- `/[locale]/products`, `/[locale]/products/[slug]`
- `/[locale]/program`, `/[locale]/partners`, `/[locale]/partners/[slug]`
- `/[locale]/research`, `/[locale]/team`, `/[locale]/activities`
- `/[locale]/contact`, `/[locale]/privacy`

### Auth & seller
- `/auth/login`, `/auth/register`, `/auth/complete`
- `/seller/dashboard`, `/seller/products`, `/seller/products/new`
- `/seller/products/[id]/edit`, `/seller/profile`, `/seller/pending`

### Admin
- `/admin/dashboard`, `/admin/sellers`, `/admin/reviews`
- `/admin/cms`, `/admin/analytics`, `/admin/health`

### API (ringkas)
- `/api/auth/*`, `/api/products`, `/api/products/[id]`, `/api/products/[id]/availability`
- `/api/admin/*`, `/api/uploads`, `/api/translate`
- `/api/telemetry/*`, `/api/outbound/*`, `/api/health`

## 8. Kebijakan data dan demo

- Produk demo tidak boleh dipromosikan sebagai stok sungguhan. Ganti foto ilustrasi, judul, deskripsi, bobot, harga, stok, link marketplace, dan status demo hanya setelah dikonfirmasi oleh pengurus.
- Jumlah anggota dan tahun aktif berasal dari proposal dan diberi catatan perlu konfirmasi kembali.
- Nomor pemilik ternak hanya ditampilkan setelah persetujuan dan verifikasi admin.
- Tali Medis dan alat deteksi estrus/IB merupakan showcase penelitian pada konfigurasi awal. Komersialisasi/pre-order default nonaktif dan hanya dapat dibuka super-admin setelah memasukkan referensi persetujuan tertulis.
- Jangan mempublikasikan rekam medis/reproduksi internal ternak dalam katalog publik. Website MVP ini tidak menggantikan sistem recording internal.
- Foto yang dipakai sebagai ilustrasi harus diganti dengan foto aktual yang memiliki izin publikasi sebelum launch.

## 9. Keamanan sebelum production

Checklist minimum:

1. Ganti `JWT_SECRET`, password demo, dan semua key.
2. Hapus akun demo atau buat akun pengelola yang sesungguhnya.
3. Pakai HTTPS dan domain milik program.
4. Pakai storage persisten untuk SQLite atau migrasi ke PostgreSQL untuk multi-instance.
5. Konfigurasikan backup dan uji restore.
6. Periksa persetujuan publikasi identitas, nomor WhatsApp, foto, merek, paten, dan konten ilmiah.
7. Validasi semua URL marketplace; gunakan HTTPS dan domain yang diizinkan.
8. Jalankan pengujian alur lengkap dengan akun seller/admin terpisah.
9. Tinjau kebijakan privasi dan aturan penyimpanan data dengan penanggung jawab program.
10. Jangan aktifkan komersialisasi alat penelitian tanpa izin tertulis dari pihak yang berwenang.

## 10. Known limitations / pekerjaan lanjutan

- Google OAuth, Gemini, dan R2 memerlukan credential dan pengujian di environment pemilik. Estimasi lead time pre-order perangkat deteksi diisi oleh super-admin saat aktivasi komersialisasi.
- Fitur verifikasi WhatsApp saat ini manual; tidak ada pengiriman OTP otomatis.
- Outbound click merupakan indikator minat, bukan bukti transaksi berhasil. Catatan transaksi aktual harus diperoleh dari pengurus.
- SQLite tidak menyediakan Row-Level Security seperti PostgreSQL; semua akses data dilindungi melalui pemeriksaan role pada server. Untuk multi-instance, migrasi ke PostgreSQL dan RLS diperlukan.
- Analitik page view/click merupakan metrik aplikasi dasar; belum mengintegrasikan Google Analytics atau sistem atribusi marketplace.
- Beberapa halaman publik menggunakan ringkasan konten/foto contoh. Perbarui melalui CMS atau source page setelah konten tervalidasi.
- CMS menyimpan konten di tabel `cms_pages`; halaman program dan profil mitra membaca key konten yang disediakan. Halaman khusus lain dapat dihubungkan ke key CMS tambahan pada tahap berikutnya.
- Belum ada automated E2E test runner yang dieksekusi pada paket ini.

## 11. Testing checklist manual

Setelah aplikasi berjalan:

1. Buka `/id`, `/en`, lalu uji header desktop/mobile dan perpindahan bahasa.
2. Cari/filter katalog berdasarkan keyword, kategori, kelompok, dan status.
3. Buka listing demo: pastikan badge demo tampil dan CTA transaksi tidak aktif untuk listing demo/alat riset.
4. Login seller demo; buat listing feed dan cattle; pastikan masuk pending review.
5. Login admin; minta revisi, tolak, dan approve listing. Uji terjemahan manual/Gemini.
6. Buat listing cattle dengan kontak owner; tanpa verifikasi owner, tombol WhatsApp publik harus nonaktif; setelah admin mencentang verifikasi pemilik dalam review, CTA baru aktif.
7. Uji toggle `Tersedia` ↔ `Terjual` pada seller portal.
8. Uji seller approval: admin harus verifikasi WhatsApp lalu menetapkan kelompok sebelum akun aktif.
9. Uji Shopee/Tokopedia hanya menerima URL HTTPS domain yang diizinkan.
10. Uji CMS, analytics, audit log, upload gambar, dan status health.
11. Uji pengaturan komersialisasi hanya dengan akun super-admin dan referensi persetujuan tertulis.
12. Uji logout, session expiry, akses langsung ke API tanpa login, dan akses seller ke data kelompok lain.

## 12. Source of truth

Dokumen sumber yang menjadi dasar pengembangan:
- PRD gabungan Banyurejo Livestock Hub v1.1.
- PRD teknis Satya (Aksara FKH UGM).
- Proposal Aksara Peduli FKH UGM.
- Output HTML Google Stitch (berkas referensi ada di `docs/stitch-html-reference.txt`).

Untuk perubahan scope, utamakan persetujuan tertulis dari tim program dan perbarui PRD/decision register sebelum mengubah behavior aplikasi.
