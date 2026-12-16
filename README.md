# Banyurejo Livestock Hub — Aksara Peduli FKH UGM

Aplikasi web responsif (**Mobile-First & Desktop**) untuk etalase informasi program **Aksara Peduli FKH UGM**, dokumentasi kegiatan lapangan, dan katalog pemasaran digital produk **Kelompok Ternak Sedyo Makmur (Padukuhan Nglengsi Wetan)** serta **Kelompok Ternak Sedyo Manunggal (Padukuhan Nglengsi Kulon)**, Kalurahan Banyurejo, Tempel, Sleman.

> **Bahasa:** Proyek ini secara eksplisit hanya menggunakan **Bahasa Indonesia** (`/id`). Rute non-`/id` otomatis diarahkan ke `/id`.

---

## 1. Gambaran Fitur & Peran Pengguna

### A. Public Website (4 Menu Utama — Tanpa Login)
1. **Home (`/id`)**
   - Profil **Aksara Peduli FKH UGM** (Tim, Tujuan, Riset, Kolaborasi, dan kontribusi **SDGs: SDG 2 & SDG 8**).
   - **Mobile Swipe Carousel** (geser kiri/kanan) untuk 4 kategori produk utama.
   - **UX-First Empty State**: Jika Super Admin menyembunyikan seluruh blok konten CMS, halaman utama menampilkan sambutan hangat & kartu akses cepat (tanpa pesan teknis "sedang disembunyikan").
2. **Kolaborator (`/id/partners`)**
   - Profil **Kelompok Ternak Sedyo Makmur** (Padukuhan Nglengsi Wetan) dan **Kelompok Ternak Sedyo Manunggal** (Padukuhan Nglengsi Kulon).
3. **Kegiatan (`/id/activities` & `/id/activities/[slug]`)**
   - Dokumentasi kegiatan lapangan Aksara FKH UGM.
   - Halaman **Detail Kegiatan (Template Artikel)**: Judul, Foto Utama + Caption, Ringkasan, Isi Artikel, dan Galeri Foto (tanpa Badge Kategori, Metadata, maupun Kartu Informasi Kegiatan).
4. **Produk (`/id/products` & `/id/products/[slug]`)**
   - **Layout Mobile 2 Kolom Padat** + **Pop-up Filter Bottom-Sheet** (Kategori, Kelompok Mitra, Jenis Kelamin Sapi, Rentang Umur & Bobot, Ketersediaan).
   - Saat opsi **Semua Kategori** terpilih: **Produk Non-Sapi (Pakan, Inseminator, Tali Medis)** tampil di atas, dipisahkan oleh **page-break** dari **Produk Ternak Sapi Hidup (Pedet, Pejantan, Indukan)** di bawah.
   - **Halaman Detail Produk**:
     - *Ternak Sapi*: Galeri foto, grid spesifikasi 2×2 (Identitas, Jenis Kelamin, Umur, Bobot), Riwayat Kesehatan & Reproduksi (opsional), Kartu Kontak Penanggung Jawab (Peternak / Admin), dan tombol **Hubungi via WhatsApp**.
     - *Pakan & Inovasi (Non-Sapi)*: Galeri foto, Harga + Satuan (mis. `/ karung`) atau status **Showcase Riset**, Deskripsi & Spesifikasi, tautan **Shopee / Tokopedia**, dan **Konsultasi via Admin FKH UGM**.

### B. Seller Portal (`/seller/*` — Peternak Mitra)
- **Registrasi Langsung Aktif**: Daftar menggunakan **Nomor WhatsApp aktif** & kata sandi (**Email bersifat opsional**), langsung aktif tanpa menunggu persetujuan admin.
- **Khusus Ternak Sapi (Pedet, Pejantan, Indukan)**: Peternak hanya dapat mengelola 3 kategori sapi; kategori Pakan, Inseminator, dan Tali Medis hanya dapat dikelola Admin.
- **Alur Tambah & Edit 3-Step Card**:
  1. *Step 1/3*: Kategori (`Pedet` / `Pejantan` / `Indukan`), Identitas Ternak, Umur, Bobot, Jenis Kelamin.
  2. *Step 2/3*: Riwayat Kesehatan & Reproduksi (opsional).
  3. *Step 3/3*: Unggah Foto (maks. 5 foto, preview langsung + konfirmasi hapus `×`, kompresi WebP), Harga Penawaran (opsional), dan **Contact Person** (otomatis menggunakan profil akun sendiri, atau cari & pilih **akun peternak lain / Admin FKH UGM** dari database).
- **Langsung Tayang (Direct Publish)**: Pengajuan dan perubahan listing sapi langsung tayang di katalog publik tanpa antrean verifikasi admin, namun tetap dapat dikelola Admin.
- **Sinkronisasi Kontak Otomatis**: Perubahan nama/nomor WhatsApp pada profil akun otomatis memperbarui kontak pada seluruh listing terkait.
- Toggle status cepat `Tersedia` ↔ `Terjual` dan aksi `Hapus Ternak` dengan konfirmasi.

### C. Admin Portal (`/admin/*` — Role `admin`)
- **Ringkasan Dashboard (`/admin/dashboard`)**: Metrik akun, produk, kunjungan, dan klik keluar.
- **Kelola Produk (`/admin/reviews` & `/api/products`)**:
  - Mengelola **Produk Non-Sapi** (`Pakan / Complete Feed`, `Inseminator`, `Tali Medis`) dengan field lengkap 1:1 terhadap Detail Produk: Kategori, Status Penayangan (`Tersedia / Komersial` vs `Showcase Riset`), Nama, Harga & Satuan, Deskripsi & Spesifikasi, Tautan Shopee/Tokopedia (HTTPS allowlist), dan Foto Produk.
  - Membantu menambahkan & mengedit **Produk Ternak Sapi** (alur 3-step sama dengan Seller Portal) dengan memilih **Akun Penjual atau Akun Admin** sebagai Contact Person.
- **Kelola Akun Penjual (`/admin/sellers`)**:
  - **Pencarian Nama Penjual** secara real-time.
  - **Tambah Akun Penjual Baru** (`POST /api/admin/sellers`).
  - **Edit Akun Penjual** (`PUT /api/admin/sellers/[id]`): ubah nama, nomor WhatsApp, email (opsional), **kelompok ternak**, dan status (`Aktif` / `Suspend` / `Revoke`) dengan sinkronisasi otomatis ke seluruh listing terkait.
- **Analitik & Kesehatan Sistem (`/admin/analytics`, `/admin/health`)**: Statistik kunjungan, klik WhatsApp/marketplace, dan status database/storage.
- *Catatan:* Admin biasa **tidak** memiliki akses ke menu CMS maupun CRUD Artikel Kegiatan.

### D. Super Admin Portal (Role `super_admin` — Eksklusif)
Selain seluruh hak akses Admin, Super Admin memiliki akses eksklusif ke:
- **Kelola Kegiatan (`/admin/activities`)**: Tambah, edit, publikasikan/sembunyikan, dan hapus artikel dokumentasi kegiatan (field 1:1 dengan Template Artikel publik).
- **CMS Visibilitas & Status Paten (`/admin/cms`)**:
  - Mengatur **tampil/sembunyi (Show/Hide)** untuk 6 kunci halaman (`about-program`, `sedyo-makmur`, `sedyo-manunggal`, `banyurejo`, `research`, `contact`). Perubahan isi teks halaman dilakukan melalui *hardcode edit* di source code.
  - Aktivasi/nonaktivasi status komersialisasi produk paten (**Tali Medis IDP000089008 B** & **Alat Deteksi Estrus IDS000008279**).

---

## 2. Teknologi & Keamanan

- **Framework**: Next.js 15 App Router + React 19 + TypeScript
- **Styling**: Tailwind CSS 3 + custom design tokens (`Plus Jakarta Sans`)
- **Database**: SQLite (`better-sqlite3`, WAL mode, foreign keys ON) dengan skema di `database/schema.sql` dan migrasi idempoten di `lib/db.ts`
- **Keamanan (Security by Design)**:
  - Autentikasi JWT cookie (`jose`) + hashing kata sandi `bcryptjs`
  - Otorisasi berbasis peran (`requireRole`) di setiap endpoint API (`seller`, `admin`, `super_admin`)
  - Validasi input ketat menggunakan `Zod` + allowlist HTTPS untuk URL Shopee/Tokopedia
  - Seluruh query database menggunakan *prepared statements* (parameterized SQL)
  - Pencatatan otomatis ke `audit_logs` untuk setiap operasi sensitif Admin/Super Admin
  - Rahasia/kredensial hanya dibaca dari environment variable (`.env.local`)

---

## 3. Menjalankan Proyek Secara Lokal

### Prasyarat
- Node.js 20.11+ (disarankan Node.js 22 LTS)
- npm 10+

### Langkah Instalasi

```powershell
# 1. Salin file environment
Copy-Item .env.example .env.local
# Edit .env.local dan isi JWT_SECRET (minimal 32 karakter acak)

# 2. Install dependency
npm install

# 3. Inisialisasi database & isi data demo
npm run db:init
npm run db:seed

# 4. Jalankan development server
npm run dev
```

Buka **`http://localhost:3000`** (otomatis diarahkan ke `/id`).

---

## 4. Daftar URL Portal & Akun Demo

### Peta Akses URL (`http://localhost:3000`)

| Portal | URL Utama |
| :--- | :--- |
| **Public Website** | `/id` • `/id/partners` • `/id/activities` • `/id/products` |
| **Login & Daftar** | `/auth/login` • `/auth/register` |
| **Seller Portal** | `/seller/dashboard` • `/seller/products` • `/seller/products/new` • `/seller/profile` |
| **Admin Portal** | `/admin/dashboard` • `/admin/sellers` • `/admin/reviews` • `/admin/analytics` • `/admin/health` |
| **Super Admin (Eksklusif)** | `/admin/activities` • `/admin/cms` |

### Akun Demo (Hasil `npm run db:seed`)

| Peran | Email | WhatsApp | Kata Sandi |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `root@banyurejo.local` | `+6281129004411` | `DemoRoot123!` |
| **Admin** | `admin@banyurejo.local` | `+6281129004410` | `DemoAdmin123!` |
| **Penjual (Sedyo Makmur)** | `seller@banyurejo.local` | `+6281234567890` | `DemoSeller123!` |
| **Penjual (Sedyo Manunggal)** | `pending@banyurejo.local` | `+6281398765432` | `DemoPending123!` |

> **Peringatan Keamanan:** Hapus atau ubah kata sandi seluruh akun demo dan ganti `JWT_SECRET` sebelum deployment ke produksi.

---

## 5. Perintah Pengembangan

```bash
npm run dev        # Menjalankan Next.js development server
npm run typecheck  # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run build      # Build produksi
npm run start      # Menjalankan server produksi lokal
npm run db:init    # Inisialisasi / migrasi skema SQLite
npm run db:seed    # Mengisi data & akun demo (idempoten)
npm run db:reset   # Reset database lokal dan seed ulang (khusus lokal)
```

---

## 6. Environment Variables

| Variable | Wajib | Fungsi |
| :--- | :---: | :--- |
| `JWT_SECRET` | **Wajib** | Secret penandatangan session cookie (min. 32 karakter acak). |
| `DATABASE_PATH` | Opsional | Lokasi file SQLite. Default: `./database/banyurejo.sqlite`. |
| `APP_URL` | Disarankan | Origin publik aplikasi untuk redirect & callback URL. |
| `DEFAULT_ADMIN_EMAIL` / `DEFAULT_ADMIN_PASSWORD` | Opsional | Kredensial akun admin demo saat menjalankan `db:seed`. |
| `DEFAULT_SELLER_EMAIL` / `DEFAULT_SELLER_PASSWORD` | Opsional | Kredensial akun seller demo saat menjalankan `db:seed`. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL` | Opsional | Penyimpanan foto Cloudflare R2 (default menyimpan di `public/uploads`). |

---

## 7. Referensi Desain & Dokumentasi

- **Desain UI/UX Figma (Mobile `390px` & Desktop `1440px` — Public, Seller, Admin & Super Admin)**:
  [Aksara FKH — Banyurejo Livestock Hub (Figma)](https://www.figma.com/design/p6Uvp8DwQ6jxHpUJkbX423/Aksara-FKH)
- **Dokumentasi Teknis & PRD**: Lihat folder `docs/` (`PRD`, spesifikasi peran, arsitektur, dan peta API).
- **Referensi Migrasi PostgreSQL + RLS**: `database/POSTGRES_RLS_REFERENCE.sql`.
