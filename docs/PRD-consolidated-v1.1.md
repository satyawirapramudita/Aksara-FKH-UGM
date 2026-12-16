# UNIVERSITAS GADJAH MADA

## PRODUCT REQUIREMENTS DOCUMENT (PRD)
# BANYUREJO LIVESTOCK HUB

**Website Profil, Showcase Penelitian, dan Katalog Pemasaran Digital Kelompok Ternak**

**Disusun oleh:**  
Rafael Mahardika Arya Dewamurti  
Satya Wira Pramudita

**YOGYAKARTA**  
**2026**

---

## IDENTITAS DAN KENDALI DOKUMEN

| Elemen | Keterangan |
|---|---|
| Document ID | PRD-AKSARA-FKH-UGM-001 |
| Nama produk | Banyurejo Livestock Hub (nama kerja; nama final perlu disetujui) |
| Versi | 1.1 – Consolidated Draft for Stakeholder Review |
| Tanggal | 9 Desember 2026 |
| Status | Draft untuk konsultasi; belum mendapat persetujuan final FKH dan mitra |
| Sumber utama | PRD Rafael v0.1; PRD teknis Satya v1.0 (1 Desember 2026); Proposal Aksara Peduli yang diberikan tim |
| Pemilik kebutuhan | Tim mahasiswa Aksara Peduli FKH UGM bersama mitra kelompok ternak |
| Penyusun | Rafael Mahardika Arya Dewamurti dan Satya Wira Pramudita |
| Platform | Responsive web application, mobile-first, desktop-supported, PWA-ready (bukan aplikasi native) |
| Bahasa | Bahasa Indonesia (default) dan English |
| Model transaksi | Katalog/promotional marketplace; transaksi diselesaikan di marketplace eksternal atau melalui WhatsApp/kontak langsung |
| Persetujuan | Menunggu review tim peneliti FKH, pengurus kelompok, dan pemangku kewenangan komersialisasi teknologi |

### Cara membaca status informasi

- **Fakta proposal:** informasi yang tertulis pada Proposal Aksara Peduli yang diberikan tim. Tetap perlu diperiksa ulang sebelum diterbitkan sebagai informasi publik terkini.
- **Spesifikasi PRD teknis:** kebutuhan yang diusulkan pada PRD Satya dan dipertahankan dalam dokumen gabungan, kecuali jika ditandai sebagai keputusan bersyarat.
- **Keputusan produk gabungan:** rekomendasi hasil penggabungan PRD Rafael dan Satya.
- **Perlu konfirmasi (TBC):** informasi yang belum dapat dipastikan dari dokumen atau masih membutuhkan persetujuan stakeholder.

> Dokumen ini merupakan spesifikasi produk dan perangkat lunak, bukan pedoman medis/veteriner, bukan instruksi penggunaan alat reproduksi, dan bukan persetujuan untuk memperjualbelikan teknologi yang memiliki Kekayaan Intelektual (KI).

---

# DAFTAR ISI

1. Ringkasan Eksekutif
2. Background dan Konteks Program
3. Product Vision, Objectives, dan Prinsip Produk
4. Target Users dan Role Model
5. Problem Statement dan User Needs
6. Scope Produk dan Prioritas MVP
7. Konsep Produk, Sitemap, dan Information Architecture
8. Domain Produk dan Aturan Katalog
9. User Journey dan Workflow Utama
10. Functional Requirements dan Acceptance Criteria
11. Data Requirements dan Rancangan Model Data
12. System Architecture dan Technical Direction
13. UI/UX Design Direction
14. Non-Functional Requirements
15. Security, Privacy, dan Governance
16. Success Metrics dan Measurement Plan
17. Roadmap, Delivery Gates, dan QA
18. Risiko, Asumsi, Dependencies, dan Decision Register
19. Pembagian Peran dan RACI Ringkas
20. Pertanyaan Validasi untuk FKH dan Mitra
21. Glosarium
22. Referensi Dokumen dan Referensi Teknis

---

# 1. RINGKASAN EKSEKUTIF

Banyurejo Livestock Hub adalah nama kerja untuk sebuah platform web yang memperkenalkan program Aksara Peduli FKH UGM, dua kelompok ternak mitra di Kalurahan Banyurejo, teknologi hasil penelitian yang relevan, serta produk peternakan yang telah disetujui untuk dipasarkan. Platform menggabungkan **research and community showcase**, **digital group profile**, **promotional product catalog**, dan **external marketplace gateway**.

Website bukan marketplace penuh. Pada MVP tidak tersedia keranjang, checkout, payment gateway, kalkulasi pengiriman, atau refund. Pembeli produk kemasan diarahkan ke halaman produk Shopee/Tokopedia jika tautannya sudah tersedia dan diverifikasi. Pembeli ternak hidup diarahkan ke WhatsApp pemilik ternak yang sebenarnya. Permintaan pre-order alat penelitian hanya diaktifkan jika tim FKH dan pemegang KI menyetujui status komersialisasi, kapasitas produksi, kontak resmi, dan ketentuan layanan.

PRD gabungan menyelaraskan dua lapisan kebutuhan:

1. **Lapisan pengalaman dan pemberdayaan:** website harus mudah ditemukan, dipercaya, dipahami, dan dikelola oleh pengurus kelompok setelah mahasiswa selesai mendampingi.
2. **Lapisan sistem dan tata kelola:** seller portal, persetujuan akun, moderasi listing, versi revisi, konten bilingual, analitik klik keluar, pengelolaan media, role-based access control, dan pemantauan aplikasi.

## 1.1 Keputusan inti produk

| Topik | Keputusan rancangan gabungan |
|---|---|
| Nama | Banyurejo Livestock Hub adalah nama kerja, belum brand final. |
| Pengguna publik | Calon pembeli, masyarakat, peternak lain, praktisi, akademisi, dan penilai program. |
| Kelompok utama | Sedyo Makmur dan Sedyo Manunggal. |
| Bahasa | Bahasa Indonesia sebagai default; English sebagai bahasa kedua untuk konten publik yang telah ditinjau. |
| Kategori MVP teknis | Ternak Hidup (**Pedet**, **Pejantan**, dan **Indukan**), Complete Feed, Tali Medis, dan Alat Bantu Deteksi Estrus & IB. Dua kategori alat memiliki status komersialisasi bersyarat. |
| Pupuk organik | Tercantum pada proposal dan PRD Rafael, tetapi dikecualikan dari MVP oleh PRD teknis Satya. Dimasukkan sebagai backlog sampai tim menyetujui cakupannya. |
| Penjualan ternak | Kontak langsung ke pemilik individual, bukan checkout marketplace umum. |
| Produk kemasan | Tautan Shopee/Tokopedia; WhatsApp dapat disediakan jika disepakati sebagai alternatif. |
| Transaksi website | Tidak ada pada MVP. |
| Seller | Anggota/peternak terverifikasi atau kader yang ditunjuk dan mencantumkan pemilik sebenarnya. |
| Moderasi | Pengajuan dan perubahan listing **Ternak (Pedet, Pejantan, Indukan)** oleh seller aktif **langsung terbit (`PUBLISHED`)** ke halaman utama dan katalog tanpa menunggu review admin, namun **tetap dapat dikelola penuh oleh admin** (edit, terjemahan EN, arsip/nonaktifkan, audit log). Perubahan status tersedia/terjual tetap satu sentuhan. Kategori selain ternak (`Complete Feed`, `Tali Medis`, `Alat Bantu Deteksi Estrus & IB`) dikelola oleh admin. |
| AI translation | Bantuan terjemahan ID ke EN yang harus direview manusia; hanya untuk konten publik non-sensitif. |
| Infrastruktur | Dirancang hemat biaya dan mudah dipindah; klaim biaya nol bukan jaminan produksi jangka panjang. |

---

# 2. BACKGROUND DAN KONTEKS PROGRAM

## 2.1 Latar belakang

Proposal Aksara Peduli menjelaskan bahwa peternakan sapi rakyat mendukung penyediaan pangan hewani dan pendapatan rumah tangga perdesaan. Produktivitas peternakan juga dipengaruhi efisiensi reproduksi, termasuk ketepatan deteksi estrus, waktu inseminasi buatan (IB), pencatatan reproduksi, pemantauan kebuntingan, persiapan kelahiran, serta penanganan awal gangguan kelahiran.

Program berlangsung di Kalurahan Banyurejo, Kapanewon Tempel, Kabupaten Sleman, Daerah Istimewa Yogyakarta, dan bekerja dengan dua kelompok ternak yang memiliki aktivitas berbeda. Intervensi program meliputi penguatan kompetensi reproduksi, penerapan teknologi, recording, manajemen usaha, dan pemasaran digital. Website berperan khusus pada penyebaran informasi dan pemasaran digital; bukan pengganti sistem recording veteriner atau keputusan dokter hewan.

## 2.2 Profil mitra berdasarkan proposal

### Kelompok Ternak Sedyo Makmur

- Lokasi: Padukuhan Nglengsi Wetan, Kalurahan Banyurejo, Kapanewon Tempel, Kabupaten Sleman.
- Jumlah anggota yang tercantum: 24 orang.
- Mulai aktif: 2019.
- Kegiatan utama: pemeliharaan dan pembibitan sapi.
- Populasi yang tercantum dalam proposal: 23 ekor, terdiri atas 9 induk betina, 4 pejantan, 6 pedet, dan 4 sapi muda.
- Masalah yang relevan untuk website: pemasaran sapi/pedet masih melalui pedagang pengumpul dan pembeli lokal; informasi harga, biaya, performa ternak, dan mekanisme pemasaran kelompok belum terdokumentasi dengan baik.
- Teknologi utama program: Tali Medis untuk membantu penanganan distokia pada ruminansia.

### Kelompok Ternak Sedyo Manunggal

- Lokasi: Padukuhan Nglengsi Kulon, Kalurahan Banyurejo, Kapanewon Tempel, Kabupaten Sleman.
- Jumlah anggota yang tercantum: 30 orang.
- Mulai aktif: 2020.
- Kegiatan utama: pemeliharaan dan penggemukan sapi potong.
- Proposal menyebut 22 ekor sapi betina sebagai ternak sasaran reproduksi; angka ini bukan inventaris stok jual dan perlu dibedakan dari jumlah sapi siap jual.
- Masalah program: keterbatasan kemampuan mendeteksi estrus secara tepat, menentukan waktu IB, dan melakukan pencatatan hasil reproduksi; pemasaran digital juga perlu diperkuat.
- Teknologi utama program: Alat Bantu Deteksi Estrus dan Inseminasi Buatan yang diadaptasikan untuk sapi.

> Semua angka di atas adalah data proposal, bukan data real-time. Sebelum dipasang di website, pengurus dan tim program harus mengonfirmasi jumlah anggota, jumlah ternak, profil, status, dan tanggal pembaruan.

## 2.3 Masalah pemasaran yang ingin dijawab

1. Informasi produk dan profil kelompok belum terkumpul dalam satu kanal digital resmi.
2. Calon pembeli belum memiliki sumber yang terstruktur untuk melihat identitas kelompok, ketersediaan produk, foto aktual, spesifikasi, dan kontak penjual.
3. Penjualan ternak hidup membutuhkan informasi pemilik individual dan komunikasi langsung, terutama karena kandang komunal dapat memiliki petak sewa yang ditempati ternak milik peternak berbeda.
4. Informasi harga, stok, serta status tersedia/terjual dapat berubah sehingga membutuhkan pengelola dan mekanisme pembaruan yang jelas.
5. Setelah pendampingan mahasiswa berakhir, kelompok tetap harus mampu mengelola website tanpa bergantung pada pengembang.

## 2.4 Konteks kepemilikan ternak individual

PRD teknis Satya menambahkan konteks operasional penting: area kandang komunal berada pada lahan milik satu pemilik lahan, sementara petak/kandang digunakan atau disewa oleh peternak individual. Karena itu, sapi atau pedet yang ditampilkan di website harus dikaitkan dengan **pemilik individual sebenarnya**, bukan otomatis dianggap milik pengurus atau kelompok.

Sistem perlu membedakan:
- kelompok yang menjadi afiliasi produsen;
- peternak yang memiliki ternak;
- kader/admin yang membantu menginput listing;
- nomor WhatsApp tujuan yang disetujui pemilik.

Listing yang dibuat oleh kader atas nama anggota lain wajib menyimpan identitas pemilik sebenarnya dan bukti persetujuan penggunaan kontak.

## 2.5 Peluang solusi digital

Website menyatukan cerita program, profil kelompok, dokumentasi, katalog produk, informasi inovasi, dan kanal pembelian. Hal ini membantu calon pembeli mengenali asal produk dan menghubungi pihak yang tepat. Admin CMS dan seller portal mengurangi ketergantungan pada pengembang untuk pembaruan rutin.

---

# 3. PRODUCT VISION, OBJECTIVES, DAN PRINSIP PRODUK

## 3.1 Product vision

**Menjadi pusat informasi dan pemasaran digital yang tepercaya, mudah dikelola, dan berkelanjutan bagi kelompok ternak Banyurejo, sekaligus memperlihatkan kontribusi penelitian dan kolaborasi lintas disiplin dalam pemberdayaan peternak.**

## 3.2 Tujuan produk

| ID | Tujuan | Hasil yang diharapkan |
|---|---|---|
| OBJ-01 | Digital identity | Kedua kelompok memiliki profil publik yang disetujui dan dapat diperbarui. |
| OBJ-02 | Product discovery | Produk siap jual memiliki katalog digital dengan informasi aktual dan terstruktur. |
| OBJ-03 | Buyer connection | Calon pembeli dapat menghubungi pemilik/kelompok atau melanjutkan ke marketplace yang tepat. |
| OBJ-04 | Research showcase | Informasi program, dosen, mahasiswa, mitra, dan teknologi hasil riset tersaji secara akurat. |
| OBJ-05 | Seller enablement | Peternak/kader yang disetujui dapat mengelola listing melalui perangkat mobile. |
| OBJ-06 | Content governance | Konten yang dikirim seller ditinjau admin, termasuk versi Bahasa Indonesia dan English. |
| OBJ-07 | Impact measurement | Tim dapat melihat kunjungan dan klik keluar menuju kanal pembelian, lalu membandingkannya dengan inquiry/transaksi aktual dari kelompok. |
| OBJ-08 | Sustainability | Pengurus dapat memperbarui informasi setelah masa pendampingan mahasiswa berakhir. |

## 3.3 Hubungan dengan target program Aksara

| Target program yang disebut dokumen | Dukungan website | Cara pengukuran |
|---|---|---|
| Minimal satu kanal pemasaran digital aktif | Website dan tautan marketplace/WhatsApp aktif | Pemeriksaan uptime dan validitas tautan |
| 100% ternak siap jual memiliki profil digital | Listing digital ternak yang sudah disetujui | Produk siap jual terdaftar / seluruh ternak siap jual yang disepakati |
| Peningkatan calon pembeli dan penjualan 20–40% (target dalam PRD teknis; proposal memiliki placeholder/angka yang perlu disepakati) | Katalog, outbound links, analytics, inquiry log | Bandingkan baseline inquiry dan transaksi sebelum/sesudah program |
| Keberlanjutan setelah 40 hari/160 JKEM pendampingan | Dashboard admin, pelatihan, panduan, admin cadangan | Uji kemandirian admin dan konsistensi pembaruan |

> Klik marketplace/WhatsApp adalah indikator minat atau tindakan lanjutan, bukan bukti transaksi. Jumlah pembeli dan nilai penjualan harus diperoleh dari catatan kelompok atau laporan marketplace.

## 3.4 Prinsip produk

1. **Mobile-first:** nyaman di layar ponsel Android dengan lebar efektif 360 px dan koneksi yang tidak selalu stabil.
2. **Plain language:** seller portal memakai Bahasa Indonesia yang sederhana dan istilah teknis dijelaskan.
3. **Trust and provenance:** asal kelompok, pemilik ternak, dan status verifikasi ditampilkan dengan jelas.
4. **Human-reviewed content:** AI boleh membantu terjemahan, tetapi tidak menggantikan pemeriksaan manusia.
5. **Safe by default:** tidak mengumbar nomor pribadi, data kesehatan individual, atau instruksi medis tanpa persetujuan.
6. **Manageable:** admin mitra dapat memperbarui produk tanpa mengubah kode.
7. **No false checkout expectation:** jelas bahwa website mengarahkan transaksi ke platform eksternal atau komunikasi langsung.
8. **Evidence-based:** klaim komposisi, mutu, manfaat, kesehatan, dan teknologi hanya ditampilkan jika tervalidasi.

---

# 4. TARGET USERS DAN ROLE MODEL

Rentang usia dan kemampuan digital di bawah merupakan hipotesis desain. Validasi melalui wawancara dan uji coba dengan calon pengguna.

## 4.1 Pengunjung umum / calon pembeli (`visitor`)

- **Demografi:** masyarakat umum, pembeli ternak, peternak lain, pelaku usaha pakan/pertanian, praktisi veteriner, akademisi, dan penilai program; usia serta lokasi tidak dibatasi.
- **Perangkat:** smartphone dan desktop.
- **Main goal:** menemukan produk, memahami spesifikasi, melihat ketersediaan, mengenali kelompok/pemilik, dan melanjutkan pembelian.
- **Kriteria:** dapat membuka website; mungkin belum mengenal kedua kelompok.
- **Kebutuhan:** foto aktual, deskripsi, harga atau cara meminta penawaran, status, identitas penjual, dan CTA yang berfungsi.
- **Hambatan:** status kedaluwarsa, spesifikasi tidak lengkap, kontak salah, tautan rusak, atau tidak jelas siapa pemilik ternak.

## 4.2 Penjual baru (Registrasi Langsung Aktif)

- **Demografi:** peternak/anggota kelompok atau kolaborator yang baru mendaftar.
- **Perangkat:** terutama smartphone Android.
- **Main goal:** membuat akun secara cepat dan langsung mulai menginput listing ternak (Pedet, Pejantan, dan Indukan).
- **Kebutuhan:** alur pendaftaran singkat (nama, email, nomor WhatsApp aktif `+62`, pilihan kelompok ternak, kata sandi) tanpa menunggu persetujuan admin.
- **Tata kelola:** akun baru langsung berstatus aktif (`seller`); admin tetap dapat memeriksa, menyesuaikan kelompok, atau menangguhkan/mencabut akses akun bila diperlukan.

## 4.3 Penjual terotorisasi (`seller`)

- **Demografi:** anggota peternak yang diverifikasi dari Sedyo Makmur/Sedyo Manunggal, atau kader pemasaran yang diberi kewenangan.
- **Perangkat:** ponsel Android kelas rendah–menengah; bisa digunakan di area kandang dengan kondisi koneksi beragam.
- **Main goal:** membuat dan memperbarui listing dengan langkah yang mudah.
- **Kebutuhan:** formulir terpandu, unggah media, penyimpanan draft, status review, pesan revisi, dan tombol cepat Tersedia/Terjual.
- **Batasan:** hanya mengelola produk yang ditugaskan kepadanya atau kelompoknya; tidak dapat menerbitkan listing tanpa review.

## 4.4 Administrator (`admin`)

- **Demografi:** mahasiswa Aksara FKH UGM, PIC pemasaran/CS, atau pengelola yang ditunjuk.
- **Perangkat:** laptop/desktop dan mobile web.
- **Main goal:** memverifikasi seller, meninjau listing, mengelola CMS, memantau kanal digital, dan menjaga kualitas informasi.
- **Kebutuhan:** queue review, editor bilingual, CMS, pengaturan kontak, laporan analytics, app health, log, dan ekspor CSV.

## 4.5 Penanggung jawab ilmiah / tim FKH

- **Demografi:** dosen/peneliti dan anggota tim FKH.
- **Main goal:** memvalidasi deskripsi teknologi, paten, terminologi reproduksi, klaim dan dokumentasi ilmiah.
- **Kebutuhan:** preview konten, proses persetujuan, ruang memberikan koreksi, serta batas yang jelas antara informasi edukasi dan panduan klinis.
- **Catatan:** tidak perlu menjadi pengguna admin teknis harian; dapat berperan sebagai content approver.

## 4.6 Admin teknis / maintainer

- **Demografi:** Rafael, Satya, atau maintainer yang ditunjuk setelah serah terima.
- **Main goal:** menjaga aplikasi, database, storage, keamanan, backup, dan deployment.
- **Kebutuhan:** dokumentasi arsitektur, environment variables, migrasi, log, pemantauan kuota, prosedur backup/restore, dan akses yang terkendali.

## 4.7 Role-based access control (RBAC)

| Role | Hak utama | Tidak boleh |
|---|---|---|
| visitor | Baca konten publik, cari/filter produk, klik CTA eksternal | Mengakses dashboard atau data internal |
| seller | Registrasi langsung aktif; membuat/mengubah/menghapus listing Ternak (**Pedet**, **Pejantan**, **Indukan**) miliknya/kelompoknya, unggah media, ubah status ketersediaan | Mengubah listing kelompok lain tanpa izin, mengubah kategori non-ternak (Pakan/Tali Medis/Alat IB) |
| admin | Verifikasi seller, review listing, CMS, kontak, analytics, app health | Mengakses secret melalui client atau membagikan data personal tanpa dasar |
| super_admin / maintainer | Seluruh hak akses `admin` **ditambah** otorisasi eksklusif untuk **CMS halaman publik** (`/admin/cms`), **menambah/mengedit/menghapus artikel pada halaman Kegiatan** (`/admin/activities`), serta pengaturan sensitif & gerbang komersialisasi paten | Menggunakan hak tinggi untuk aktivitas harian yang tidak diperlukan |

Penugasan kelompok (partner group) harus tersimpan dalam database dan menjadi dasar pembatasan akses. Admin dapat menonaktifkan akun seller; histori listing dan analytics tetap tersimpan untuk audit.

---

# 5. PROBLEM STATEMENT DAN USER NEEDS

## 5.1 Problem statement utama

Bagaimana menyediakan satu platform yang membuat profil dua kelompok ternak dan produk siap jual dapat ditemukan serta dipercaya oleh calon pembeli, sekaligus memungkinkan peternak/kader memperbarui informasi melalui smartphone dengan proses yang sederhana, terkontrol, dan dapat dilanjutkan setelah pendampingan mahasiswa berakhir?

## 5.2 Pertanyaan desain

- Bagaimana calon pembeli membedakan produk dari Sedyo Makmur dan Sedyo Manunggal?
- Bagaimana calon pembeli mengetahui bahwa seekor sapi/pedet milik peternak tertentu, bukan otomatis milik pengurus kelompok?
- Bagaimana seller dengan keterampilan digital yang beragam dapat membuat listing tanpa kewalahan?
- Bagaimana admin memastikan informasi publik akurat dan aman?
- Bagaimana tim dapat mengetahui apakah website menghasilkan minat pembeli dan bukan hanya page views?
- Bagaimana konten ilmiah ditampilkan tanpa menjadi panduan tindakan veteriner?

## 5.3 Kebutuhan pengguna prioritas

| Pengguna | Kebutuhan |
|---|---|
| Calon pembeli | Katalog, detail, status, kredibilitas asal produk, identitas pemilik, kontak/tautan pembelian |
| Seller | Form mobile, draft, unggah foto/video, status review, revisi, update ketersediaan |
| Pengurus kelompok | Kontrol atas listing, pemilik, harga/stok, kontak, dan penanggung jawab |
| Tim FKH | Konten penelitian dan paten yang akurat, proses validasi sebelum publikasi |
| Admin/maintainer | RBAC, RLS, audit log, CMS, analytics, monitoring, backup, panduan teknis |

---

# 6. SCOPE PRODUK DAN PRIORITAS MVP

## 6.1 In scope – MVP

### Public website
- Beranda/landing page.
- Halaman profil program dan dua kelompok ternak.
- Halaman mitra kelembagaan Pemerintah Kalurahan Banyurejo.
- Halaman tim: tiga dosen pembimbing dan 20 mahasiswa lintas disiplin, jika data dan persetujuan publikasi sudah tersedia.
- Showcase penelitian, inovasi, dan dua KI/paten.
- Katalog empat kategori sesuai PRD teknis Satya, dengan status komersialisasi alat ditandai bersyarat.
- Pencarian dan filter kategori, kelompok, serta ketersediaan.
- Detail produk dengan metadata kategori, foto/video, status, dan CTA yang tepat.
- Bilingual ID/EN dengan URL locale.
- Kegiatan/artikel/dokumentasi dan kontak.

### Seller portal
- Pendaftaran dan login langsung aktif (tanpa menunggu persetujuan admin).
- Pengisian profil seller dan kelompok.
- Form produk terpandu berdasarkan kategori.
- Upload foto/video dan kompresi.
- Penyimpanan draft lokal saat koneksi terganggu (best-effort; jangan menyimpan credential di local storage).
- Pengajuan dan perubahan listing **Ternak (Pedet, Pejantan, Indukan)** langsung terbit (*direct publish*) tanpa antre review admin, namun tetap tercatat di histori revisi/audit log dan dapat dikelola penuh oleh admin.
- Tombol satu langkah Tersedia/Terjual tanpa antre review.
- Kontak produk ternak (Pedet, Pejantan, Indukan) otomatis mengikuti akun seller yang sedang login, atau seller dapat memilih **akun seller lain sebagai Contact Person** melalui **search bar pencarian akun seller** dari database (hanya akun `seller` aktif dengan persetujuan).

### Admin portal
- Approval/revocation seller.
- Queue review listing dan revisi.
- Editor konten Indonesia dan English.
- Pembuatan terjemahan AI yang bisa diedit manusia.
- CMS halaman program, paten, tim, mitra, kegiatan, kontak.
- Pengelolaan external URLs dan nomor kontak.
- Visitor/page view dan outbound click analytics.
- Export CSV.
- Health/quota monitor sesuai dukungan provider.
- Audit log dan error log.

## 6.2 Out of scope – MVP

- Keranjang belanja, checkout, pembayaran, escrow, ongkir, pengiriman, tracking, refund.
- Integrasi API marketplace yang memerlukan akses khusus; MVP memakai tautan eksternal yang dikelola admin.
- Aplikasi native Android/iOS.
- Sistem recording reproduksi/kesehatan lengkap, kalender reproduksi, rekam medis, atau dashboard klinis.
- Diagnosis, rekomendasi medis, prediksi penyakit, instruksi penggunaan alat, dan pengambilan keputusan klinis.
- Marketplace untuk semua kelompok Aksara; platform dibatasi pada tim FKH UGM dan dua mitra Banyurejo.
- Penjualan alat penelitian sebelum keputusan KI/komersialisasi disetujui.
- Produk pupuk organik pada MVP gabungan saat ini; dapat diaktifkan setelah keputusan scope.

## 6.3 Conditional scope / feature flag

| Fitur | Kondisi untuk diaktifkan |
|---|---|
| Tali Medis sebagai listing komersial + Shopee/Tokopedia CTA | Persetujuan tertulis tim FKH/pemegang KI, produsen, harga, stok, garansi, training, maintenance, safety note, tautan marketplace valid |
| Alat Deteksi Estrus & IB sebagai pre-order | Persetujuan komersialisasi, kemampuan produksi, lead time, operator/service/support, persetujuan nomor WhatsApp dosen yang ditunjuk, SOP pemesanan |
| WhatsApp number ownership verification otomatis | Tersedia WhatsApp Business API/provider/webhook yang resmi dan disetujui; jika tidak, gunakan verifikasi manual admin atau tunda fitur otomatis |
| AI translation | Konten yang dikirim hanya materi publik dan tidak sensitif; human review wajib |
| Pupuk organik | Tim menyetujui masuk MVP dan menyerahkan informasi spesifikasi/kemasan/harga/stok serta kanal jual |

## 6.4 Prioritas

- **P0:** fitur wajib untuk MVP yang telah dikonfirmasi.
- **P1:** fitur penting dan bernilai tinggi; dapat diluncurkan setelah alur utama stabil.
- **P2:** pengembangan lanjutan.
- **Conditional:** hanya aktif setelah stakeholder memberi persetujuan.

---

# 7. KONSEP PRODUK, SITEMAP, DAN INFORMATION ARCHITECTURE

## 7.1 Positioning

**Banyurejo Livestock Hub – Aksara Peduli Research Showcase & Promotional Livestock Marketplace.** Positioning ini menggabungkan profil kelompok, hasil riset dan pemberdayaan, serta jalur pemasaran produk.

## 7.2 Sitemap publik & Navigasi Utama

Navigasi utama website publik terdiri dari **4 menu utama**:

| Menu Utama | Route | Cakupan Konten |
|---|---|---|
| **Home** | `/[locale]` | **Aksara**: profil program, **tim** (dosen & mahasiswa), **tujuan**, **riset** FKH UGM, dan **kolaborasi** |
| **Kolaborator** | `/[locale]/partners` | Profil kelompok ternak mitra **Sedyo Makmur** & **Sedyo Manunggal** (serta Pemerintah Kalurahan Banyurejo) |
| **Kegiatan** | `/[locale]/activities` | **Dokumentasi kegiatan Aksara** (pelatihan, pendampingan lapangan, berita & arsip foto) |
| **Produk** | `/[locale]/products` | Katalog produk: **Pedet** (beserta Pejantan & Indukan), **Pakan** (`Complete Feed`), **Inseminator** (`Alat Bantu Deteksi Estrus & IB`), dan **Tali Medis** |

```text
/
├── /[locale]                         Home — Aksara (Tim, Tujuan, Riset, Kolaborasi)
├── /[locale]/partners                Kolaborator — Sedyo Makmur & Sedyo Manunggal
│   ├── /sedyo-makmur                 Profil Sedyo Makmur
│   ├── /sedyo-manunggal              Profil Sedyo Manunggal
│   └── /banyurejo                    Profil Pemerintah Kalurahan
├── /[locale]/activities              Kegiatan — Dokumentasi kegiatan Aksara
├── /[locale]/products                Produk — Katalog dan pencarian
│   ├── /pedet-sapi                   Kategori ternak: Pedet
│   ├── /pejantan-sapi                Kategori ternak: Pejantan
│   ├── /indukan-sapi                 Kategori ternak: Indukan
│   ├── /complete-feed                Kategori Pakan (Complete Feed)
│   ├── /alat-deteksi-estrus-ib       Kategori Inseminator (Alat Deteksi Estrus & IB — bersyarat)
│   ├── /tali-medis                   Kategori Tali Medis (bersyarat)
│   └── /[slug]                       Detail produk
├── /[locale]/program                 Detail lanjutan Program Aksara Peduli (tautan pendukung)
├── /[locale]/research                Detail lanjutan Riset & Paten (tautan pendukung)
├── /[locale]/team                    Detail lengkap Tim Aksara (dosen & mahasiswa)
├── /[locale]/contact                 Kontak dan lokasi umum
└── /[locale]/privacy                 Privasi dan penggunaan data
```

## 7.3 Sitemap portal privat

```text
/auth/login
/auth/register
/seller/dashboard
/seller/products
/seller/products/new
/seller/products/[id]/edit
/seller/profile
/admin/dashboard
/admin/sellers
/admin/reviews
/admin/reviews/[revisionId]
/admin/products
/admin/cms/program
/admin/cms/partners
/admin/cms/research
/admin/cms/team
/admin/activities (khusus super_admin — CRUD artikel kegiatan)
/admin/settings/contacts
/admin/analytics
/admin/health
/admin/audit-logs
```

Route final dapat disesuaikan arsitektur, tetapi kemampuan dan batas role harus tetap.

## 7.4 Struktur halaman beranda (Home — Aksara)

Halaman utama (`/[locale]`) berfokus pada pengenalan **Aksara (Tim, Tujuan, Riset, Kolaborasi)** sekaligus menjadi pintu masuk ke 3 menu utama lainnya (**Kolaborator**, **Kegiatan**, dan **Produk**):

1. **Header**: logo/nama, 4 menu utama (**Home**, **Kolaborator**, **Kegiatan**, **Produk**), pencarian, bahasa ID/EN, tombol utama “Lihat Produk”.
2. **Hero Aksara**: fotografi asli peternakan Banyurejo, pengenalan Aksara Peduli FKH UGM, CTA menuju **Produk** dan **Kolaborator**.
3. **Tujuan Aksara**: penjelasan tujuan program pemberdayaan, kesehatan reproduksi, pakan, dan akses pasar digital bagi peternak Banyurejo.
4. **Tim Aksara**: profil ringkas kolaborasi dosen & mahasiswa multidisiplin FKH UGM (dengan tautan ke daftar lengkap tim).
5. **Riset & Inovasi**: showcase hasil riset FKH UGM (**Inseminator / Alat Deteksi Estrus & IB** dan **Tali Medis**) dengan label “hasil penelitian” dan gerbang komersialisasi bersyarat.
6. **Kolaborasi**: ringkasan kemitraan bersama **Sedyo Makmur**, **Sedyo Manunggal**, dan Pemerintah Kalurahan Banyurejo (tautan ke halaman **Kolaborator** dan **Kegiatan**).
7. **Ringkasan 4 Kategori Produk**: pintu cepat ke katalog **Produk** (**Pedet** [termasuk Pejantan & Indukan], **Pakan**, **Inseminator**, **Tali Medis**).
8. **Footer**: kontak resmi, alamat umum, tautan 4 menu utama, kebijakan privasi, kredit program.

## 7.5 Konsep halaman profil kelompok

Setiap halaman kelompok perlu memuat identitas, sejarah singkat, fokus kegiatan, anggota (angka yang disetujui), aktivitas produksi, dokumentasi, teknologi yang diterapkan, produk terkait, dan kontak publik. Hindari menampilkan data personal anggota tanpa persetujuan.

## 7.6 Konsep halaman katalog

- Search field.
- Filter kategori.
- Filter kelompok.
- Filter ketersediaan.
- Sort opsi (mis. terbaru, nama, ketersediaan; harga hanya bila datanya konsisten).
- Product card dengan foto aktual, nama, kelompok, kategori, harga/label “hubungi untuk harga”, dan availability badge.
- Filter state disimpan pada URL query parameter agar dapat dibagikan melalui WhatsApp.
- Empty state, loading state, error state, dan tombol reset filter.

---

# 8. DOMAIN PRODUK DAN ATURAN KATALOG

## 8.1 Empat kategori menurut PRD teknis Satya

### Kategori 1 – Ternak Hidup: Pedet, Pejantan, dan Indukan (Live Cattle)

**Creator:** seller terotorisasi atau admin.  
**Metadata yang diperlukan:**
- ID/kode ternak atau ear tag.
- Ras/jenis sapi jika diketahui dan dapat diverifikasi.
- Jenis kelamin.
- Umur dalam bulan.
- Bobot badan dalam kg dan tanggal pengukuran.
- Ringkasan kondisi kesehatan yang disetujui penanggung jawab veteriner.
- Riwayat kesehatan/vitamin/obat cacing yang relevan dan disetujui untuk dipublikasikan.
- Ringkasan reproduksi/asal induk-pejantan jika relevan dan tersedia.
- Kelompok afiliasi.
- Referensi petak kandang atau lokasi umum (jangan mengungkap titik pribadi yang tidak perlu).
- Owner Credentials Card: nama pemilik sebenarnya, kelompok, status verified, kontak WhatsApp aktif dan consent.
- Foto/video aktual.

**Availability lifecycle:** `TERSEDIA` ↔ `TERJUAL`.  
**CTA:** “Hubungi Pemilik via WhatsApp” mengarah ke nomor pemilik ternak tertentu, bukan selalu ke nomor ketua kelompok. Pesan otomatis memuat nama/kode ternak, URL halaman, dan bahasa pilihan. Listing yang terjual tetap dapat ditampilkan dengan label TERJUAL jika admin memilihnya; CTA dinonaktifkan.

### Kategori 2 – Complete Feed

**Creator:** seller terotorisasi atau admin.  
**Metadata:** berat bersih per kemasan/sak, komposisi utama, highlight nutrisi yang tervalidasi, target ternak (pembibitan/penggemukan/pedet sesuai validasi), instruksi pemberian pakan, instruksi penyimpanan, kelompok produsen, foto kemasan, harga, stok, dan URL marketplace.

**Availability:** `TERSEDIA` / `STOK HABIS`.  
**CTA:** Shopee dan Tokopedia jika masing-masing tautan tersedia dan valid. Jangan menampilkan tombol marketplace yang belum dikonfigurasi.

### Kategori 3 – Tali Medis (Conditional Commercial Listing)

**Informasi riset yang tercantum dalam proposal:** Tali Medis merupakan alat bantu penanganan distokia pada ruminansia. Proposal menyebut Paten Indonesia `IDP000089008 B`, pemegang paten Universitas Gadjah Mada, dan inventor Agung Budiyanto, Taufik Mukti, serta drh. Mandala Priwi Whelma Alfons; paten diberikan 14 Agustus 2023. Uraian alat menyebut webbing polyester, tali jerat, tali kait, simpul jerat, ring jalan dan kili kait. Dimensi yang tertulis: tali jerat panjang sekitar 83–93 cm, tali kait sekitar 125–135 cm, lebar 2–7 cm, serta komponen logam antikarat.

**Aturan website:**
- Default adalah halaman showcase inovasi, bukan listing jual.
- Jika komersialisasi disetujui, boleh dibuat listing dengan paten/KI, spesifikasi final yang tervalidasi, status ketersediaan, syarat penggunaan, informasi pelatihan/dukungan, batas keselamatan, dan tautan marketplace.
- Hindari instruksi penggunaan klinis secara rinci di halaman penjualan; arahkan pada SOP dan pelatihan resmi yang disediakan pihak berwenang.
- CTA Shopee/Tokopedia hanya diaktifkan setelah link resmi telah divalidasi.

### Kategori 4 – Alat Bantu Deteksi Estrus & Inseminasi Buatan

**Informasi riset yang tercantum dalam proposal:** Teknologi menggunakan sensor kamera dan monitor untuk membantu visualisasi organ reproduksi. Invensi dasarnya tercatat pada Paten Sederhana `IDS000008279`, pemegang paten Universitas Gadjah Mada; inventor Agung Budiyanto, Budi Pramono, Dwi Sunu Datrianto, dan Dony Nurcahya; diberikan 4 Juni 2024. Deskripsi teknis dalam proposal menyebut gun inseminasi, bodi selongsong stainless steel, pegangan, sensor kamera, kabel data, dan monitor; ukuran acuan yang disebut meliputi gun sekitar 30 cm, selongsong sekitar 20 cm dengan diameter 12 mm, serta kamera 8 MP. Proposal menjelaskan adaptasi untuk sapi perlu memperhatikan ukuran dan anatomi sapi.

**Aturan website:**
- Default adalah showcase inovasi.
- Bila pre-order disetujui, tampilkan badge PRE-ORDER, estimasi lead time yang ditetapkan pihak produsen, batas pemesanan, status preorder, kontak resmi, catatan operator kompeten, serta disclosure bahwa pembelian tidak berarti alat dapat digunakan tanpa pelatihan/otorisasi.
- CTA “Pre-Order via WhatsApp” diarahkan ke nomor resmi yang disimpan pada pengaturan admin/database terenkripsi atau konfigurasi rahasia; jangan hardcode di frontend.
- Jangan menyimpulkan bahwa perangkat memiliki fitur “AI” jika dokumen hanya menyebut sensor kamera dan monitor; nama “Camera AI Aid” di PRD teknis harus dikonfirmasi apakah benar menggunakan AI.

## 8.2 Kategori pupuk organik – backlog / perlu keputusan

Proposal dan PRD awal Rafael mencantumkan kegiatan pembuatan dan pemasaran pupuk organik dari limbah peternakan. Namun, PRD teknis Satya secara eksplisit mengecualikannya dari MVP. Karena spesifikasi gabungan harus menyelesaikan perbedaan ini secara terbuka, pupuk organik ditempatkan pada backlog. Jika disetujui kembali, atribut minimum meliputi berat kemasan, komposisi/bahan, tanggal/batch produksi, petunjuk penyimpanan, klaim mutu yang memiliki bukti, stok, harga, dan link pembelian.

## 8.3 Data produk yang belum dapat dipastikan

Catatan lapangan awal menyebut “masing-masing kelompok 2 sak”, “200 kg”, bahan akrilik, dan 3D printing, serta ada satu nama produk yang terlupa. Dokumen proposal/PRD yang tersedia belum cukup untuk memastikan apakah hal tersebut merujuk pada complete feed, pupuk, komponen alat, atau produk berbeda. Data ini harus ditandai TBC dan tidak boleh dibuat menjadi spesifikasi publik sampai dikonfirmasi.

## 8.4 Aturan CTA per kategori

| Kategori | CTA utama | Tujuan |
|---|---|---|
| Ternak Hidup (Pedet, Pejantan, Indukan) | Hubungi Pemilik via WhatsApp | Pemilik individual terkait listing |
| Complete Feed | Beli di Shopee / Tokopedia | Tautan produk resmi yang sudah dicek |
| Tali Medis | Showcase dahulu; CTA marketplace bersyarat | Hanya bila komersialisasi disetujui |
| Alat Deteksi Estrus & IB | Showcase dahulu; Pre-Order via WhatsApp bersyarat | Kontak resmi pihak yang diberi kuasa |
| Pupuk organik | Tidak ada pada MVP gabungan | Backlog sampai scope dikonfirmasi |

---

# 9. USER JOURNEY DAN WORKFLOW UTAMA

## 9.1 Pembelian produk kemasan

1. Pengunjung membuka website.
2. Pengunjung memilih kategori Complete Feed.
3. Pengunjung melihat katalog, filter, dan detail.
4. Pengunjung memeriksa berat kemasan, komposisi yang disetujui, target ternak, harga/stok, produsen, dan foto.
5. Pengunjung menekan Shopee/Tokopedia.
6. Sistem mencatat event klik outbound tanpa menyimpan data personal yang tidak diperlukan.
7. Pengunjung dialihkan ke marketplace di tab baru.
8. Pembayaran dan pengiriman berlangsung di marketplace.

## 9.2 Inquiry pembelian ternak hidup

1. Pengunjung membuka katalog Pedet/Sapi.
2. Pengunjung memfilter kelompok/ketersediaan.
3. Pengunjung membuka detail ternak.
4. Pengunjung membaca kode ternak, umur, jenis kelamin, bobot, data kesehatan publik yang disetujui, foto, status, dan owner card.
5. Pengunjung menekan Hubungi Pemilik via WhatsApp.
6. Redirect endpoint mencatat kanal dan produk, lalu mengarahkan ke pemilik yang benar.
7. Pemilik memverifikasi ketersediaan/kondisi, mengatur kunjungan/pemeriksaan, negosiasi, dan logistik.
8. Kelompok/pemilik mencatat hasil inquiry dan transaksi di luar sistem; status website diperbarui menjadi TERJUAL jika selesai.

## 9.3 Registrasi seller (Aktif Langsung)

1. Calon seller membuka halaman pendaftaran (`/auth/register`).
2. Memilih Google OAuth atau email/password.
3. Mengisi nama, email, nomor WhatsApp aktif, kelompok/afiliasi, dan kata sandi.
4. Nomor dinormalisasi ke format internasional `+62` dan divalidasi.
5. Akun langsung dibuat dengan role `seller` dan status `active` **tanpa perlu menunggu persetujuan admin**.
6. Seller langsung diarahkan ke `/seller/dashboard` dan dapat segera menambah listing ternak (**Pedet**, **Pejantan**, atau **Indukan**).
7. Admin tetap dapat memantau daftar akun di portal admin, menyesuaikan penetapan kelompok, atau melakukan suspend/revoke bila ditemukan penyalahgunaan.

**Catatan:** `wa.me` hanya membuka percakapan. Ia tidak dengan sendirinya memverifikasi kepemilikan nomor. Verifikasi otomatis memerlukan alur inbound WhatsApp Business API/provider resmi dan webhook. Jika integrasi itu belum siap, gunakan verifikasi manual admin dan jangan klaim nomor telah diverifikasi otomatis.

## 9.4 Pembuatan, perubahan, dan pengelolaan listing Ternak (Pedet, Pejantan, Indukan)

1. Seller aktif membuka Seller Portal (khusus kategori ternak: **Pedet**, **Pejantan**, dan **Indukan**).
2. Form menampilkan langkah pengisian ringkas (3 langkah): (1) Jenis Ternak (`Pedet` / `Pejantan` / `Indukan`), Identitas Ternak, Umur, Bobot, Jenis Kelamin; (2) Riwayat Kesehatan & Reproduksi (opsional) serta pilihan **Contact Person** (akun sendiri atau cari akun seller lain dari database via search bar); (3) Foto Ternak & Harga Penawaran (opsional).
3. Seller menyimpan draft lokal atau langsung menerbitkan listing.
4. Pengajuan baru maupun perubahan konten **Pedet, Pejantan, dan Indukan** oleh seller **langsung terbit (`PUBLISHED`)** ke halaman utama dan katalog tanpa menunggu persetujuan admin.
5. Setiap pembuatan atau perubahan tetap menyimpan snapshot pada `product_revisions` dan tercatat pada `audit_logs`.
6. **Admin tetap dapat mengelola penuh listing ternak pasca-tayang**: mengedit konten ID/EN, menjalankan bantuan AI translation ID→EN (review manusia), menonaktifkan/mengarsipkan listing bermasalah, atau mengubah status ketersediaan.
7. Seller dapat mengubah status `Tersedia`/`Terjual` kapan saja dengan satu tombol dan konfirmasi.
8. Kategori non-ternak (**Complete Feed/Pakan**, **Tali Medis**, dan **Alat Bantu Deteksi Estrus & IB**) hanya dikelola dan diperbarui oleh admin.

## 9.5 Konten riset, paten, dan tim

1. Admin menyiapkan draf halaman.
2. Penanggung jawab ilmiah FKH menerima preview.
3. FKH memeriksa istilah, dasar ilmiah, batas klaim, nomor KI, kredit inventor, status komersialisasi, hak foto/video, dan peringatan keselamatan.
4. Admin memperbaiki konten sesuai masukan.
5. Konten dipublikasikan setelah persetujuan tercatat.

## 9.6 Sequence outbound CTA

```mermaid
sequenceDiagram
  actor Visitor
  participant Web as Next.js Web
  participant API as Server Route
  participant DB as PostgreSQL
  participant Ext as Shopee/Tokopedia/WhatsApp
  Visitor->>Web: Klik CTA pada produk
  Web->>API: Minta redirect dengan product_id dan channel
  API->>API: Validasi allowlist dan rate limit
  API->>DB: Simpan event anonim (jika consent/policy mengizinkan)
  API-->>Web: 302 redirect ke tujuan tervalidasi
  Web->>Ext: Buka platform eksternal
```

---

# 10. FUNCTIONAL REQUIREMENTS DAN ACCEPTANCE CRITERIA

**Priority legend:** P0 = wajib untuk MVP; P1 = polish/fitur bernilai tinggi; P2 = post-MVP; Conditional = hanya setelah persetujuan/ketergantungan terpenuhi.

## 10.1 Crosswalk requirement dari PRD Rafael

| ID awal | Requirement | Prioritas | Dipetakan ke |
|---|---|---|---|
| FR-01 | Beranda: intro, kelompok, produk unggulan, inovasi, CTA | P0 | FR-SHOW |
| FR-02 | Profil masing-masing kelompok | P0 | FR-SHOW-04 |
| FR-03 | Daftar produk aktif dan kelompok asal | P0 | FR-MKT-01 |
| FR-04 | Detail produk dan spesifikasi | P0 | FR-MKT-02/03/04 |
| FR-05 | CTA eksternal | P0 | FR-MKT-02/03/04 |
| FR-06 | Admin login | P0 | FR-AUTH |
| FR-07 | CRUD produk dan status | P0 | FR-SELL/FR-ADM |
| FR-08 | Upload dan pengelolaan media | P0 | FR-SELL-02 |
| FR-09 | Kelola link dan kontak | P0 | FR-ADM-03 |
| FR-10 | Kelola profil dan kegiatan | P1 | FR-ADM-03 |
| FR-11 | Showcase inovasi tervalidasi | P0 | FR-SHOW-02 |
| FR-12 | Status tersedia/terjual/stok habis | P0 | FR-SELL-04 |
| FR-13 | Analitik klik | P1 (Satya mengusulkan P0 untuk report program) | FR-ADM-04 |
| FR-14 | Admin dibatasi per kelompok | P1/P0 keamanan | RBAC/RLS |
| FR-15 | QR Code produk | P2 | Backlog |

## 10.2 Authentication and Seller Authorization (`FR-AUTH`)

| ID | Prioritas | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-AUTH-01 | P0 | Seller dapat daftar/login dengan Google OAuth dan email/password. WhatsApp sebagai metode ketiga jika integrasi verifikasi resmi telah tersedia. | Metode aktif terlihat jelas; login/logout/reset password berjalan; error diberi pesan yang mudah dipahami. |
| FR-AUTH-02 | P0 | Nomor WhatsApp aktif wajib disimpan untuk seller yang memerlukan kontak pembeli. Normalisasi 08xx menjadi +628xx. | Format tidak valid ditolak di client dan server; helper text menjelaskan nomor harus aktif. |
| FR-AUTH-03 | P0 | Akun penjual baru langsung berstatus `active` (`seller`) setelah validasi pendaftaran berhasil tanpa syarat approval admin; akses tetap dibatasi pada kelompok ternak yang dipilih. | Setelah mendaftar, seller langsung masuk ke `/seller/dashboard` dan dapat menginput Pedet, Pejantan, dan Indukan; API tetap menolak akses ke kelompok/akun lain. |
| FR-AUTH-04 | P0 | Admin dapat approve, reject, suspend, atau revoke seller; histori listing/analytics tidak hilang. | Akses mutasi seller yang disuspend dihentikan di server dan database policy. |
| FR-AUTH-05 | P0 | Admin menetapkan kelompok/afiliasi seller (`Sedyo Makmur`, `Sedyo Manunggal`, atau tim FKH sesuai otorisasi). | Seller hanya melihat data yang menjadi hak aksesnya. |
| FR-AUTH-06 | Conditional | Verifikasi kepemilikan nomor WhatsApp melalui provider resmi/webhook atau manual verification admin. | Tidak boleh dianggap terverifikasi hanya karena nomor dimasukkan atau link wa.me dibuka. |

## 10.3 Public showcase and bilingual experience (`FR-SHOW`)

| ID | Prioritas | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-SHOW-01 | P0 | Bilingual switch ID/EN pada header. URL menggunakan locale, misalnya `/id/...` dan `/en/...`. | Berpindah bahasa tidak kehilangan halaman yang sedang dibuka; semua UI labels diterjemahkan; EN hanya menampilkan konten yang telah disetujui. |
| FR-SHOW-02 | P0 | Research & Patent Showcase memuat latar program, tujuan, dampak, SDGs yang relevan, dan dua teknologi/KI. | Menampilkan nomor KI dan kredit inventor sesuai validasi; tidak membuat klaim teknis/medis di luar sumber. |
| FR-SHOW-03 | P0 | Halaman tim memuat tiga dosen pembimbing dan 20 mahasiswa multidisiplin, bila data dan persetujuan tersedia. | Admin dapat mengubah profil; mahasiswa dapat dikelompokkan menurut program studi/peran; halaman responsif. |
| FR-SHOW-04 | P0 | Halaman terpisah untuk Sedyo Makmur, Sedyo Manunggal, dan mitra pemerintah Banyurejo. | Setiap halaman menampilkan deskripsi, foto, fokus kegiatan, anggota (angka tervalidasi), produk terkait, dan kontak publik yang disetujui. |
| FR-SHOW-05 | P1 | Halaman Activities/Kegiatan. | Artikel/foto kegiatan dapat **ditambah, diedit, dipublikasikan/draft, dan dihapus secara eksklusif oleh `super_admin`** melalui `/admin/activities` & `/api/admin/activities`. |
| FR-SHOW-06 | P0 | Semua konten ilmiah melalui validasi. | Konten memiliki status draft/review/approved dan nama approver/tanggal persetujuan. |

## 10.4 Promotional marketplace and outbound routing (`FR-MKT`)

| ID | Prioritas | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-MKT-01 | P0 | Browse katalog dengan filter kategori empat kelompok produk, partner group, availability, dan pencarian kata kunci. | Hanya listing published yang tampil; filter state tersimpan dalam URL query; tersedia reset filter dan empty state. |
| FR-MKT-02 | P0 | Detail Pedet/Sapi memuat metadata ternak dan owner credentials card. | Tampilkan kode ternak, ras bila diketahui, sex, age, weight + tanggal ukur, health/repro summary yang disetujui, media, kelompok, owner, verified badge. |
| FR-MKT-03 | P0 | Complete Feed menampilkan data produk dan CTA Shopee/Tokopedia. | Link HTTPS tervalidasi allowlist; tombol hanya tampil jika URL benar-benar ada; buka tab baru dengan `noopener noreferrer`. |
| FR-MKT-04 | Conditional | Tali Medis dapat menjadi listing komersial jika mendapat persetujuan. | Sebelum persetujuan, hanya showcase; setelah approval, wajib ada metadata final, status, safety note, dan link valid. |
| FR-MKT-05 | Conditional | Alat Deteksi Estrus & IB menampilkan PRE-ORDER dan CTA WhatsApp resmi jika disetujui. | Harus ada lead time, status PO, kontak resmi, pengelola pesanan, terms, serta approval komersialisasi. |
| FR-MKT-06 | P1 | Listing Terjual dapat tetap terlihat untuk social proof. | Label TERJUAL/SOLD ditampilkan; CTA dimatikan; produk ditempatkan di bawah listing available. |
| FR-MKT-07 | P0 | Semua outbound CTA dicatat sebagai event analytics. | Event mencatat product, category, group, channel, locale, timestamp, dan request ID; tidak menyimpan PII yang tidak diperlukan. |
| FR-MKT-08 | P0 | Owner-specific WhatsApp routing untuk sapi/pedet. | Server mengambil kontak terotorisasi; pesan prefilled memuat kode ternak dan URL; rate limit aktif. |
| FR-MKT-09 | P0 | External URL divalidasi dengan allowlist dan tidak dapat dipakai sebagai open redirect. | Server menolak domain/URL yang tidak diizinkan. |
| FR-MKT-10 | P1 | Product inquiry logging sederhana untuk admin/kader. | Dapat mencatat inquiry valid secara manual tanpa mengklaim semua klik sebagai inquiry. |

## 10.5 Seller portal (`FR-SELL`)

| ID | Prioritas | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-SELL-01 | P0 | Guided product form dengan bahasa Indonesia sederhana dan field dinamis sesuai kategori. | Usable pada lebar 360 px; contoh input disediakan; validasi inline; progress step jelas. |
| FR-SELL-02 | P0 | Upload foto dari kamera/galeri dan video pendek; kompresi image ke WebP sekitar ≤800 KB bila kualitas memadai. Video >25 MB ditolak dengan pesan jelas. | Preview tersedia; tipe file dibatasi; upload dapat diulang; URL media baru disimpan setelah upload berhasil. |
| FR-SELL-03 | P0 | Pengajuan baru dan perubahan konten **Ternak (Pedet, Pejantan, Indukan)** oleh seller langsung terbit (`PUBLISHED`) ke halaman utama/katalog tanpa menunggu review admin, sambil tetap mencatat snapshot revisi dan audit log agar dapat dikelola admin. | Perubahan langsung tampil di katalog publik; histori revisi dan audit log tersimpan; admin tetap dapat mengedit, menerjemahkan EN, atau mengarsipkan listing kapan saja. |
| FR-SELL-04 | P0 | Seller dapat toggle `Tersedia`/`Terjual` atau `Stok tersedia`/`Stok habis` dengan satu aksi dan confirmation dialog. | Perubahan berlaku cepat pada publik tanpa review ulang dan tercatat di audit log. |
| FR-SELL-05 | P0 | Kelola owner profile default dan owner details per listing. | Kader dapat menginput listing atas nama peternak lain dengan izin dan nomor tujuan milik owner sebenarnya. |
| FR-SELL-06 | P0 | Seller melihat status listing miliknya (`draft`, `published`, `available`, `sold`, `archived`) beserta riwayat pembaruan. | Status terlihat jelas; akses mutasi mengikuti role dan kelompok; admin tetap dapat mengelola listing seller. |
| FR-SELL-07 | P1 | Draft lokal best-effort saat jaringan drop. | Form dapat memulihkan input teks yang belum dikirim; data sensitif tidak disimpan tanpa proteksi. |
| FR-SELL-08 | P1 | Seller dapat melihat listing miliknya dan ringkasan performa dasar. | Tidak dapat melihat analytics/contacts pribadi seller lain. |

## 10.6 Administrator portal (`FR-ADM`)

| ID | Prioritas | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-ADM-01 | P0 | Pengelolaan listing Ternak (Pedet, Pejantan, Indukan) pasca-tayang & manajemen produk non-ternak + editor bilingual. | Admin dapat melihat, mengedit, menerjemahkan (ID→EN), atau mengarsipkan listing ternak yang diterbitkan seller kapan saja, serta mengelola penuh produk Pakan, Tali Medis, dan Alat Bantu. |
| FR-ADM-02 | P0/Conditional | One-click AI translation ID→EN. | Admin memicu dari server route; hasil dapat diedit; tidak auto-publish; error/rate limit ditangani; layanan dapat dimatikan via config. |
| FR-ADM-03 | P0 | CMS untuk program, research/patents, team, partners, activities, dan global contacts. | Perubahan konten tidak memerlukan redeploy; konten memiliki draft/published state; kontak terlindungi. |
| FR-ADM-04 | P0 | Analytics visitor traffic + outbound click dengan breakdown channel/category/group dan export CSV. | Filter rentang waktu; event dapat dihitung; CSV mengikuti filter; label membedakan klik, inquiry, dan transaksi. |
| FR-ADM-05 | P1 | App Health & Quota Monitor. | Menampilkan status koneksi DB, storage used/limit jika provider expose, ukuran database jika tersedia, heartbeat, error terbaru; jika provider tidak expose metrik, tampil “tidak tersedia” alih-alih data palsu. |
| FR-ADM-06 | P0 | Seller authorization management. | Admin dapat assign partner group dan revoke/suspend. |
| FR-ADM-07 | P0 | Kelola global settings. | Admin dapat memperbarui kontak resmi dan CTA destinations tanpa hardcode di frontend. |
| FR-ADM-08 | P0 | Audit log. | Aksi approve/reject, edit, status toggle, revoke, dan perubahan kontak memiliki actor, timestamp, entity, dan before/after yang aman. |

## 10.7 Content/UX system states

Semua fitur relevan harus menyediakan state berikut:
- Loading/skeleton yang stabil.
- Empty state untuk belum ada listing/artikel.
- Error state dengan pesan dan tombol retry yang aman.
- Success toast setelah tindakan berhasil.
- Validation error inline pada field.
- Confirmation modal untuk aksi destruktif/status sold/revoke.
- Disabled state dengan alasan yang terbaca.
- Upload progress, retry, cancel, dan file-size error.
- Offline/connection-lost notice pada seller portal.
- Pending review state dan feedback revision.
- Expired/unavailable listing state.
- Permission denied/unauthorized route state.
- Modal dan toast harus keyboard accessible, memiliki focus management, dan tidak menutup pesan penting terlalu cepat.

---

# 11. DATA REQUIREMENTS DAN RANCANGAN MODEL DATA

Rancangan berikut bersifat konseptual; nama kolom dan relasi final diselaraskan saat ERD dan migrasi dibuat.

## 11.1 Entitas inti

| Entitas | Isi dan tujuan |
|---|---|
| `profiles` | Data dasar akun, nama, nomor kontak, role, status, consent |
| `partner_groups` | Sedyo Makmur, Sedyo Manunggal, Pemerintah Kalurahan, FKH team (sesuai kebutuhan) |
| `group_memberships` | Hubungan user dengan kelompok, role dalam kelompok, status verifikasi |
| `seller_profiles` | Profil seller, nomor WhatsApp, status active/verified, data yang boleh tampil |
| `owner_profiles` | Identitas pemilik individual ternak dan kontak yang disetujui |
| `categories` | Kategori produk dan aturan metadata/CTA |
| `products` | Record utama listing, group, seller, owner, slug, status publish, availability, category |
| `product_revisions` | Versi draft/pending/rejected/approved dan snapshot konten |
| `livestock_details` | Data khusus sapi/pedet: ID, breed, sex, age, weight, public health/repro summary |
| `feed_details` | Data complete feed: net weight, ingredients, target livestock, storage/feeding directions |
| `innovation_details` | Data showcase teknologi/KI dan status komersialisasi |
| `product_media` | Foto/video, order, alt text, MIME, file size, owner, storage key |
| `marketplace_links` | Channel, destination URL, status validation, product, group |
| `external_contacts` | Kontak owner/official WhatsApp; protected access and consent |
| `activities` | Artikel dan dokumentasi kegiatan |
| `team_members` | Dosen dan mahasiswa; role/program study, profile, photo permission |
| `cms_pages` | Konten program, about, privacy, contact, bilingual content |
| `global_settings` | Contact route, site locale, app switches, safe config; never store API secrets here |
| `review_actions` | Approve/reject/revision, admin note, timestamp |
| `audit_logs` | Mutasi penting dari user/admin/system |
| `outbound_click_events` | Telemetry klik eksternal anonim/terbatas |
| `page_view_events` | Event kunjungan jika consent/privacy policy mengizinkan |
| `system_health_snapshots` | Hasil pemantauan health dan quota jika tersedia |

## 11.2 Hubungan utama

- Satu `partner_group` memiliki banyak membership dan produk.
- Satu seller dapat memiliki membership pada satu kelompok atau beberapa kelompok bila diberi otorisasi.
- Satu produk memiliki satu kategori, satu group, satu pembuat, dan dapat memiliki satu owner individual jika berupa ternak.
- Satu produk mempunyai banyak media, link marketplace, dan revisions.
- Satu revision dibuat oleh seller/admin dan diputuskan reviewer admin.
- Satu outbound click mengacu pada product dan channel, tetapi tidak harus menyimpan identitas pengunjung.
- Satu inovasi dapat memiliki metadata KI dan status komersialisasi yang berbeda dari status publikasi kontennya.

## 11.3 Status yang disarankan

**Listing moderation:** `DRAFT`, `PENDING_REVIEW`, `NEEDS_REVISION`, `REJECTED`, `PUBLISHED`, `ARCHIVED`.  
**Availability:** `AVAILABLE`, `SOLD`, `OUT_OF_STOCK`, `PREORDER_OPEN`, `PREORDER_CLOSED`, `UNAVAILABLE`.  
**Seller:** `PENDING`, `ACTIVE`, `SUSPENDED`, `REJECTED`, `REVOKED`.  
**Commercialization:** `NOT_APPROVED`, `UNDER_REVIEW`, `APPROVED`, `REVOKED`.  
**Content approval:** `DRAFT`, `IN_REVIEW`, `APPROVED`, `PUBLISHED`, `ARCHIVED`.

Moderation status dan availability harus menjadi field terpisah. Listing bisa `PUBLISHED` tetapi `SOLD`.

## 11.4 Validasi dan data quality

- Gunakan ID unik/slug yang tidak berubah ketika judul diubah.
- Weight dan age memiliki unit eksplisit.
- Umur sapi dihitung/diinput sebagai bulan sesuai sumber yang dapat dipercaya; hindari angka perkiraan yang tak diverifikasi.
- Bobot menyertakan tanggal penimbangan.
- Harga menyimpan IDR dan tipe harga (fixed/negotiable/contact for quote).
- Status stok harus diperbarui setelah transaksi/perubahan.
- Semua foto produk harus aktual atau diberi label ilustrasi; jangan mencampur stock photo dengan produk nyata tanpa disclosure.
- Kontak pemilik hanya ditampilkan/dialihkan dengan persetujuan pemilik.
- Jangan memindahkan catatan kesehatan/reproduksi privat ke database publik.

---

# 12. SYSTEM ARCHITECTURE DAN TECHNICAL DIRECTION

## 12.1 Prinsip arsitektur

1. Modular, typed, dan mudah diuji.
2. Backend memegang aturan bisnis; frontend tidak boleh menjadi satu-satunya pengaman.
3. Semua akses data sensitif dilindungi server authorization dan database RLS.
4. Media tidak disimpan sebagai base64 di database; gunakan object storage.
5. Integrasi pihak ketiga dipisah melalui adapter/service agar dapat diganti.
6. Fitur bersyarat (WhatsApp OTP, AI translation, sales of innovation) dapat dinyalakan/dimatikan melalui konfigurasi.
7. Arsitektur tidak boleh mengandalkan satu provider free tier sebagai jaminan operasional selamanya.

## 12.2 Stack usulan

| Layer | Teknologi dalam PRD Satya | Catatan implementasi gabungan |
|---|---|---|
| Frontend | Next.js App Router + TypeScript + Tailwind CSS | Gunakan komponen terstruktur, server/client components sesuai kebutuhan, strict TypeScript. |
| Database | Supabase PostgreSQL | Gunakan migration file, RLS, constraints, indexes, transaction untuk publish revisions. |
| Authentication | Supabase Auth (Google + email) | WhatsApp auth memerlukan provider/webhook resmi atau manual verification; jangan pura-pura OTP otomatis. |
| Object storage | Cloudflare R2 | Presigned upload URL; public/private bucket policy jelas; image compression dan size validation. |
| AI translation | Gemini API | Server-side only; konten publik non-sensitif; hasil selalu human-reviewed; free tier content-use policy perlu dipertimbangkan. |
| Hosting | Vercel/Cloudflare/alternatif | Provider diputuskan setelah pemeriksaan lisensi/paket komersial, biaya, adapter Next.js, dan kebutuhan operasional. |
| Edge/security | Cloudflare DNS/CDN/WAF bila digunakan | Rate limiting, TLS, caching dan anti-bot sesuai paket dan konfigurasi. |
| Monitoring | Structured logs + health endpoint | Hindari menampilkan quota palsu; gunakan provider API yang benar atau status N/A. |

## 12.3 Catatan penting kelayakan hosting dan biaya

- **Vercel Hobby:** ketentuan Vercel menyatakan penggunaan paket Hobby hanya untuk personal/non-komersial. Karena platform ini mendukung promosi/penjualan produk, jangan mengasumsikan Vercel Hobby layak untuk produksi. Pilih paket/penyedia yang memperbolehkan penggunaan komersial atau lakukan self-hosting setelah analisis.
- **Supabase Free:** proyek dengan aktivitas database rendah selama periode sekitar tujuh hari dapat dijeda otomatis. Ping terjadwal bukan jaminan permanen. Perlu kebijakan backup dan pemulihan; untuk layanan yang diandalkan kelompok, paket berbayar atau database host alternatif perlu dibahas.
- **Cloudflare R2:** kuota gratis saat ini mencakup 10 GB-month storage, 1 juta operasi Class A, 10 juta Class B, dan egress gratis. Kuota bukan tanpa batas; penggunaan di atas kuota dapat dikenakan biaya. Tarif dapat berubah.
- **Gemini Free Tier:** kebijakan harga menyatakan data yang dikirim pada free tier dapat digunakan untuk peningkatan produk, sedangkan tier berbayar menyebut data tidak digunakan untuk tujuan tersebut. Jangan mengirim PII, data kontak pribadi, riwayat kesehatan/reproduksi individual, atau informasi rahasia ke free tier. Translation hanya untuk teks publik yang aman; opsi manual/human translation harus selalu tersedia.
- **Zero-cost target:** boleh dijadikan aspirasi biaya awal, bukan SLA atau janji “gratis selamanya”. Domain, backup, monitoring, traffic, storage, provider terms, dan support dapat menimbulkan biaya.

## 12.4 High-level component architecture

```mermaid
flowchart TB
  Visitor[Public Visitor] --> Public[Next.js Public Website]
  Seller[Farmer / Seller] --> Portal[Mobile Seller Portal]
  Admin[Admin / Reviewer] --> AdminUI[Admin Dashboard]
  Public --> App[Server Actions / API Layer]
  Portal --> App
  AdminUI --> App
  App --> Auth[Supabase Auth]
  App --> DB[(PostgreSQL + RLS)]
  App --> Storage[Object Storage: R2]
  App --> Translate[Translation Provider Adapter]
  App --> Telemetry[Analytics Events]
  App --> Ext[Validated External Destinations]
  Ext --> WA[WhatsApp]
  Ext --> Market[Marketplace]
```

## 12.5 Deployment environments

- **Local development:** `.env.local`, local seed/demo data, local test storage or mock adapter.
- **Staging:** test project/bucket, test contact numbers, fake seller accounts, non-production translation key.
- **Production:** domain/SSL, production keys, backup strategy, restricted admin access, logging, alerting, and written owner.

Development, staging, and production secrets must not be mixed. `.env.example` contains key names only and no real values.

## 12.6 File upload flow

1. Client checks MIME, extension, and maximum file size.
2. Image is resized/compressed client-side; WebP used where supported while preserving readable detail.
3. Server validates seller authorization and issues a short-lived signed upload URL.
4. Client uploads directly to R2.
5. Server confirms object metadata and links media to a draft revision.
6. Admin reviews preview and alt text.
7. Failed upload can retry; orphaned uploads are cleaned by a scheduled maintenance job.

## 12.7 External integration adapters

- `MarketplaceLinkService`: validates and redirects only to allowlisted domains.
- `WhatsAppContactService`: resolves owner or professor contact server-side; generates prefilled message; rate-limits route.
- `TranslationService`: wraps Gemini or other provider; returns draft translation; supports timeout, retry, quota/rate limit and disabled mode.
- `StorageService`: abstracts R2 signing and local/mock storage for tests.
- `AnalyticsService`: logs event with privacy-preserving identifiers and prevents naive duplicate inflation where feasible.

---

# 13. UI/UX DESIGN DIRECTION

## 13.1 Visual reference

Gambar AgrovA yang dilampirkan digunakan sebagai **referensi mood dan komposisi visual**, bukan untuk menyalin logo, tulisan, layout secara pixel-perfect, atau aset berhak cipta. Karakter desain yang dituju:
- Agriculture editorial, modern, premium, simple, dan bersih.
- Header putih yang ringan dengan navigasi rapi.
- Hero lebar dengan foto landscape pertanian/peternakan yang kuat.
- Headline besar dan kontras, CTA jelas.
- Strip aksen kuning untuk angka/impact/trust message.
- Banyak ruang putih, grid asimetris, card berjarak lega.
- Warna hijau tua sebagai identitas alam dan peternakan; kuning panen sebagai aksen.
- Section bawah yang gelap/hijau untuk CTA dan footer.

## 13.2 Arah visual yang direkomendasikan

| Token | Value usulan | Penggunaan |
|---|---|---|
| Forest 900 | `#173B2B` | Hero overlay, heading gelap, footer |
| Forest 700 | `#28563D` | Primary button, links, highlight |
| Harvest Yellow | `#EFCB39` | CTA accent, badge penting, trust strip |
| Warm Ivory | `#F6F5EF` | Section background |
| White | `#FFFFFF` | Main canvas/card |
| Charcoal | `#202720` | Body text |
| Muted | `#6C756D` | Secondary text |
| Border | `#E3E6E0` | Divider, border |

Warna final perlu contrast-check WCAG AA; yellow tidak digunakan untuk teks kecil di atas white jika kontrasnya tidak memenuhi. Aksen warna tidak perlu dipaksakan pada semua komponen.

## 13.3 Tipografi dan layout

- Display/headings: Manrope atau Plus Jakarta Sans (pilih satu setelah visual test).
- Body: Inter atau Manrope; hindari memuat banyak font family.
- Body desktop: 16–18 px; mobile minimum 16 px untuk teks utama.
- Container maksimum sekitar 1200–1280 px.
- Spacing scale: kelipatan 4/8 px.
- Button/input min-height dan target sentuh: 48 px pada portal seller.
- Radius konsisten: 12–20 px; shadow tipis dan tidak berlebihan.
- Breakpoints: mobile 360–767 px, tablet 768–1023 px, desktop ≥1024 px (dapat disesuaikan).
- Gunakan photo crop yang konsisten, hero image asli, dan card media dengan aspect ratio yang disengaja.

## 13.4 UX requirements

- Navigasi publik jelas dan konsisten.
- Bahasa switch menjaga page yang sedang dibuka.
- CTA primer berbeda menurut kategori produk.
- Form seller dipecah menjadi langkah yang mudah.
- Input diberi contoh, unit dan validasi yang jelas.
- Error menjelaskan tindakan berikutnya.
- Modal punya judul, deskripsi, tombol utama, tombol batal, focus trap, dan close behavior yang dapat diakses.
- Toast tidak menjadi satu-satunya tempat untuk menyampaikan informasi penting.
- Semua halaman memiliki loading, empty, error, disabled, success, dan permission state yang sesuai.
- Hormati `prefers-reduced-motion`; animasi hanya memberi umpan balik, bukan dekorasi berlebihan.

---

# 14. NON-FUNCTIONAL REQUIREMENTS

| Area | Requirement |
|---|---|
| Usability | Bahasa sederhana; alur seller dapat diselesaikan melalui smartphone; label/tombol tidak ambigu. |
| Accessibility | Target sentuh minimal 48×48 px pada seller portal; kontras teks normal target ≥4.5:1; keyboard navigation; focus visible; alt text; label form; dialog accessible. |
| Responsiveness | Layout bekerja pada 360 px mobile, tablet, laptop dan desktop. |
| Performance | Target Lighthouse Performance ≥90 untuk halaman publik dan LCP <2.5 detik pada simulasi 4G setelah optimasi; dianggap target pengujian, bukan jaminan. |
| Network resilience | Media dikompres; form memberi status upload; draft dapat dipulihkan secara terbatas jika koneksi putus. |
| Security | RBAC, database RLS, input validation, output sanitization, rate limiting, secret management, CSRF strategy sesuai arsitektur. |
| Privacy | Data owner/nomor WA hanya ditampilkan dengan consent; data internal ternak tidak publik; analytics tidak mengumpulkan PII berlebihan. |
| Reliability | Error boundary, retry yang aman, backup dan restore, health checks, structured logs. |
| Maintainability | Strict TypeScript, modul domain terpisah, migrations, test suite, README, changelog, env example. |
| Scalability | Pagination, indexes, image resizing, caching/ISR sesuai freshness, modular adapters, monitoring quota. |
| SEO | Metadata per locale, semantic HTML, sitemap, robots, structured data jika relevan, alt text dan share preview. |
| Localization | ID/EN UI labels, content fields, locale-aware route, currency IDR, phone normalization. |

---

# 15. SECURITY, PRIVACY, DAN GOVERNANCE

## 15.1 Security by design

1. **No hardcoded secrets:** `SUPABASE_SERVICE_ROLE_KEY`, `R2_SECRET_ACCESS_KEY`, `GEMINI_API_KEY`, `CRON_SECRET`, OAuth secrets, and webhook secrets only in environment variables/server secret store.
2. **Defense in depth:** every server action/API checks session and role; RLS also enforces access. Do not trust role information supplied by client state.
3. **Input validation:** use Zod or equivalent schema validation on client and server; normalize phone; validate numbers/ranges; sanitize rich text; escape output.
4. **External URLs:** allow only HTTPS and recognized marketplace/WhatsApp domains. Prevent open redirect attacks.
5. **Rate limiting:** seller auth, WA redirect, review endpoints, upload signing, telemetry, and health endpoints.
6. **Prepared queries:** use Supabase SDK/ORM with parameterized queries; no SQL string concatenation.
7. **Session handling:** secure, HTTP-only cookies as appropriate; protect admin actions; revoke sessions on suspension/revocation.
8. **Audit trail:** record high-impact actions without storing secrets or unnecessary sensitive snapshots.
9. **File safety:** restrict MIME/size, random object keys, signed upload URLs, no executable file types, safe image rendering.
10. **Error handling:** public users see safe messages; detailed stack traces go only to protected logs.

## 15.2 Data protection

- Publicly display only approved information.
- Obtain consent for owner name, WhatsApp, photo, and listing.
- Keep private health/reproductive history out of public listing unless a limited summary is approved by the responsible veterinarian and owner.
- Avoid publishing personal home addresses or exact private locations.
- Do not send personal phone numbers or sensitive livestock/medical records to free-tier AI services.
- Define retention and deletion rules for account data and logs.
- Privacy notice explains analytics and external redirects.

## 15.3 Content governance

| Content | Owner/approver |
|---|---|
| Group profile and member counts | Group chair/authorized group representative |
| Livestock owner details and WhatsApp | Actual cattle owner, with group validation |
| Feed ingredients/nutritional claims | Competent Agriculture/FKH reviewer and producer |
| Innovation/patent descriptions | FKH research lead/IP authority |
| Team and lecturer profile | FKH/team member concerned |
| Marketplace links/prices/stock | Seller and group marketing PIC; admin review |
| English translation | Admin reviewer; technical terms validated by FKH |
| Contact of supervising professor | Professor or designated representative |

---

# 16. SUCCESS METRICS DAN MEASUREMENT PLAN

## 16.1 KPI definitions

| Dimension | Metric | Definition/formula | Initial target |
|---|---|---|---|
| Digital identity | Approved partner profiles | Count of active approved partner profiles | 2/2 farmer group profiles; government partner if approved |
| Catalog coverage | Ready-to-sell listing coverage | Approved digital profiles / all products the group confirms ready for sale ×100% | 100% of agreed ready-to-sell products |
| Channel availability | Active marketing channels | Count of working official digital channels per group | At least one active digital channel per group |
| Seller adoption | Admin/seller independence | User completes product update without developer intervention | At least 1 primary + 1 backup admin per group if group agrees |
| Engagement | Product detail views | Number of unique/total detail views in period | Baseline after launch; monitor monthly |
| Intent | Outbound CTR | Valid outbound clicks / product detail views ×100% | Establish baseline month one; set target after baseline |
| Inquiry | Valid inquiries | Unique real buyer inquiries recorded by owner/group | Compare with pre-launch baseline |
| Sales | Transaction count and value | Actual completed sales and value reported by group | Compare with baseline; align 20–40% program target once defined |
| Freshness | Listing freshness | % published listings reviewed/updated within agreed interval or when status changes | 100% active listings have assigned owner and update procedure |
| Sustainability | Admin continuity | Admins successfully perform routine update and account handover | Training and handover completed; 1 backup admin per group |
| Reliability | Service availability | Successful health checks / total scheduled checks | Target agreed after provider selected; no absolute guarantee |

## 16.2 Analytics event model

Fields: `event_id`, `event_name`, `occurred_at`, `product_id`, `category_id`, `partner_group_id`, `channel`, `locale`, `page_path`, `anonymous_visitor_id` (pseudonymous/rotating if used), `referrer_domain` where appropriate, and `request_id`. IP address should not be persisted long-term unless there is a documented security need and retention policy.

Event types include `page_view`, `product_view`, `outbound_click`, `inquiry_recorded`, `listing_published`, and `availability_changed`. Keep click, inquiry, and sale as distinct event concepts.

## 16.3 Baseline measurement

- Collect available sales/inquiry data before website launch.
- Record date range and source for baseline.
- Use the first month of launch to establish web traffic and outbound CTR baseline.
- Compare inquiry and completed sales against baseline using the same period length and seasonality caveats.
- Do not report increased sales solely from click counts.

---

# 17. ROADMAP, DELIVERY GATES, DAN QA

## Phase 1 – Requirements and stakeholder validation

- Review both PRDs with FKH and group representatives.
- Confirm product categories, commercial status, ownership, contacts, target metrics, data availability, language and user roles.
- Record sign-off and change log.

**Gate:** requirements, scope, and decision register approved.

## Phase 2 – System design and UI/UX

- Final sitemap and user journeys.
- High-fidelity responsive Stitch screens and design tokens.
- System architecture diagram.
- ERD, RLS policy matrix, migration plan, and external integration contracts.
- Prototype test with a farmer/seller and prospective buyer.

**Gate:** UI/UX and architecture reviewed before implementation.

## Phase 3 – Foundation, database, auth, and security

- Next.js TypeScript scaffold.
- Database migrations, seed data, indexes, RLS.
- Google/email auth and role authorization.
- Storage upload path and test environment.
- Audit logs and error boundaries.

**Gate:** security and data tests pass.

## Phase 4 – Feature implementation

- Public bilingual showcase and CMS.
- Product catalog/detail/search/filter.
- Seller portal and pending moderation.
- External CTA and telemetry.
- AI translation adapter with safe fallback.
- Analytics and app health panel.

**Gate:** all P0 acceptance criteria pass.

## Phase 5 – SQA, launch, and handover

- Unit, integration, RLS/security, accessibility, and end-to-end tests.
- Mobile-device testing (especially 360 px Android viewport).
- Broken link and stale listing review.
- Production deployment after provider terms/budget decision.
- Admin training, SOP, credentials handover, and backup/restore walkthrough.

**Gate:** group admin can manage products and status independently; FKH signs off research content.

## 17.1 Definition of Done

A feature is done only when:
- It satisfies its requirement and acceptance criteria.
- Loading, empty, error, success, disabled and permission states are covered as relevant.
- Input is validated on the server.
- Authorization and database policies are tested.
- Keyboard and mobile interactions are checked.
- Unit/integration/E2E tests relevant to the flow pass.
- Logs and user-facing errors are appropriate.
- Documentation is updated.
- No secret is committed.
- Content in the feature is approved by the correct stakeholder.

---

# 18. RISIKO, ASUMSI, DEPENDENCIES, DAN DECISION REGISTER

## 18.1 Risk register

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Data produk/stok/harga belum final | Katalog salah/menyesatkan | Tetapkan PIC dan data approval sebelum publish |
| Produk yang terlupa dan “2 sak/200 kg” belum jelas | Kesalahan kategori/jumlah | Konfirmasi nama, satuan, stok, dan pemilik |
| Akrilik/3D print belum terpetakan | Spesifikasi alat keliru | Minta BOM/komponen dan foto alat dari peneliti |
| Komersialisasi alat belum diputuskan | Risiko KI/hukum/reputasi | Default showcase-only; conditional CTA |
| Owner contact tanpa consent | Pelanggaran privasi/kepercayaan | Consent dan owner verification |
| Nomor WhatsApp tidak aktif/salah | Inquiry gagal | Test berkala, update contact, admin validation |
| Seller tidak aktif | Listing tak terurus | Kader utama/cadangan, pelatihan dan SOP |
| Konten ilmiah salah | Risiko keselamatan/reputasi | FKH approval gate |
| Free tier berubah/hibernasi | Website tidak tersedia atau biaya muncul | Backup, monitoring, provider plan review, migration strategy |
| AI translation salah | Informasi veteriner tidak tepat | Human review; safe public content only |
| Admin credential hilang | Tidak dapat mengelola produk | Password reset, recovery, backup admin |
| Foto besar/koneksi lambat | Website lambat/gagal upload | Compression, responsive images, upload retry |

## 18.2 Decision register

| ID | Keputusan terbuka | Default aman sampai diputuskan | Pemilik keputusan |
|---|---|---|---|
| D-01 | Apakah pupuk organik masuk MVP? | Tidak masuk MVP (sesuai PRD Satya); tetap backlog | Product owners + mitra |
| D-02 | Apakah Tali Medis dijual publik? | Showcase only; hide buy CTA | FKH/IP authority |
| D-03 | Apakah alat deteksi estrus–IB menerima pre-order? | Showcase only; hide PO CTA | FKH/IP authority + produsen |
| D-04 | Siapa pemilik/produsen dan penanggung jawab garansi/maintenance alat? | Jangan listing komersial | FKH/produsen |
| D-05 | “2 sak/200 kg” merujuk produk apa? | Tidak ditampilkan sebagai stok final | Group PIC |
| D-06 | Produk apa yang terlupa disebut pada catatan awal? | Tidak menebak | Group PIC |
| D-07 | Akrilik/3D print digunakan untuk bagian apa? | Tidak mengklaim sebagai spesifikasi final | FKH/product engineer |
| D-08 | Siapa owner tiap ternak dan nomor WA yang boleh dipublikasikan? | Jangan publish nomor tanpa consent | Individual owner + group |
| D-09 | Metode WhatsApp auth? | Email/Google + admin manual verification; automated WhatsApp only after provider design | Technical owners |
| D-10 | Apakah Vercel Hobby boleh digunakan? | Tidak untuk deployment komersial; pilih paid/commercial-compatible provider | Maintainers + sponsor |
| D-11 | Apakah Supabase Free cukup untuk produksi? | Prototype/staging only unless operational acceptance includes pause/backup risks | Maintainers + sponsor |
| D-12 | Budget domain, storage, database, backup, AI translation? | Buat estimasi dan owner biaya sebelum launch | Program owner |
| D-13 | Siapa nomor resmi WhatsApp dosen untuk pre-order? | Tidak ada CTA sebelum nomor dan consent disetujui | Dosen terkait |
| D-14 | Apakah semua dosen/mahasiswa bersedia profilnya dipublikasi? | Tampilkan hanya data yang sudah disetujui | Individu + FKH |
| D-15 | Apakah “Camera AI Aid” benar menggunakan AI? | Sebut nama alat sesuai deskripsi ilmiah yang tervalidasi, tanpa label AI yang belum terbukti | Tim peneliti |

## 18.3 Assumptions

- Nama Banyurejo Livestock Hub bersifat sementara.
- Kedua kelompok dapat menunjuk minimal satu admin utama dan satu admin cadangan jika tersedia.
- Penjualan ternak hidup diselesaikan langsung dengan pemilik/kelompok.
- Harga, stok, dan profil produk dapat diperbarui pihak kelompok.
- Konten publik dapat ditinjau sebelum launch.
- Pihak FKH memberikan persetujuan atas materi penelitian dan KI.

---

# 19. PEMBAGIAN PERAN DAN RACI RINGKAS

| Aktivitas | Rafael Mahardika Arya Dewamurti | Satya Wira Pramudita | FKH | Kelompok |
|---|---|---|---|---|
| Koordinasi kebutuhan dan stakeholder | Lead | Support | Consult | Consult |
| Product requirements dan dokumentasi | Lead | Co-author | Review | Review |
| Sitemap, user flow, UI/UX, Stitch | Lead | Review/implement | Review konten | Uji kegunaan |
| Architecture, database, RBAC/RLS | Consult | Lead | Review kebutuhan | Confirm workflow |
| Frontend/backend | Co-implement | Lead teknis | Validate content | UAT |
| Validasi istilah/teknologi veteriner | Coordinate | Implement corrections | Accountable | Consult |
| Validasi listing dan ownership | Coordinate | Implement safeguards | Consult | Accountable |
| Analytics dan impact reporting | Coordinate | Implement | Review KPI | Supply inquiry/sales data |
| Pelatihan/admin handover | Co-lead | Co-lead | Support | Participate |

Peran ini merupakan usulan; dapat diubah sesuai kapasitas dan pembagian resmi tim.

---

# 20. PERTANYAAN VALIDASI UNTUK FKH DAN MITRA

## 20.1 Produk dan pemasaran

1. Produk apa saja yang benar-benar akan dijual dalam MVP?
2. Apakah pupuk organik masuk atau dikeluarkan dari scope MVP?
3. Apa nama produk yang terlupa pada catatan awal?
4. “Dua sak per kelompok” dan “200 kg” itu merujuk ke produk, kemasan, total stok, atau kuantitas produksi?
5. Apa spesifikasi complete feed: berat, komposisi, target ternak, instruksi pemberian, penyimpanan, harga, stok, foto, dan link marketplace?
6. Sudah adakah etalase resmi Shopee/Tokopedia? Siapa pemilik akun dan PIC update?
7. Untuk pedet/sapi, siapa pemilik sebenarnya, bagaimana pemeriksaan/kunjungan, negosiasi, pembayaran, dan pengangkutan dilakukan?

## 20.2 Teknologi dan KI

1. Apakah Tali Medis hanya menjadi aset kelompok atau boleh dijual kepada publik?
2. Apakah alat deteksi estrus–IB dapat menerima pre-order? Siapa yang memproduksi dan melayani?
3. Siapa pemegang kewenangan komersialisasi dan persetujuan merek/nomor KI?
4. Akrilik dan 3D printing merujuk komponen mana? Apakah prototype atau spesifikasi final?
5. Apa spesifikasi final alat deteksi untuk aplikasi sapi, bukan hanya spesifikasi invensi awal kambing/domba?
6. Apakah istilah “AI” benar-benar mewakili cara kerja perangkat?
7. Konten, foto, video, diagram, dan kutipan paten apa yang boleh dipublikasi?
8. Peringatan keselamatan/rujukan klinis apa yang harus ditampilkan?

## 20.3 Seller, kontak, dan operasional

1. Siapa admin utama dan cadangan dari masing-masing kelompok?
2. Apakah kader boleh membuat listing atas nama pemilik ternak lain? Bagaimana izin owner dicatat?
3. Siapa yang melakukan verifikasi seller dan berapa lama prosesnya?
4. Apakah Google/email auth cukup untuk versi awal dan apakah verifikasi WhatsApp otomatis benar-benar dibutuhkan?
5. Nomor mana yang menjadi kontak publik kelompok dan nomor mana yang privat?
6. Siapa pemilik nomor profesor/dosen untuk pre-order, dan apakah setuju dicantumkan?
7. Seberapa sering stok/harga/status berubah dan siapa yang wajib memperbaruinya?
8. Siapa yang membiayai domain, hosting, database, backup, storage, AI translation, dan pemeliharaan setelah program berakhir?

## 20.4 Konten program

1. Apakah daftar 3 dosen dan 20 mahasiswa final? Data apa yang boleh ditampilkan?
2. Apakah pemerintah Kalurahan ingin memiliki halaman profil khusus?
3. Apakah target kuantitatif 20% atau 40% yang akan dipakai sebagai KPI final? Apa baseline dan periodenya?
4. Data anggota/populasi ternak pada proposal sudah diperbarui atau belum?
5. Siapa yang memberi persetujuan final untuk Bahasa Indonesia dan English?

---

# 21. GLOSARIUM

| Istilah | Arti sederhana |
|---|---|
| Pedet | Anak sapi. |
| Estrus/birahi | Fase reproduksi ketika sapi betina menunjukkan tanda siap dikawinkan. |
| IB | Inseminasi Buatan, dilakukan oleh petugas/inseminator yang kompeten. |
| Distokia | Kesulitan melahirkan yang perlu dinilai/ditangani tenaga kompeten. |
| Recording | Pencatatan identitas, reproduksi, kesehatan, dan kegiatan ternak. |
| Complete feed | Pakan komplit yang dirancang berdasarkan formulasi dan kebutuhan ternak. |
| Marketplace | Platform eksternal seperti Shopee/Tokopedia untuk transaksi. |
| CTA | Call to Action, tombol/tautan yang mengajak pengguna melakukan tindakan. |
| CMS | Content Management System, alat untuk memperbarui halaman dan konten tanpa menulis kode. |
| RBAC | Role-Based Access Control, pembatasan fitur berdasarkan peran pengguna. |
| RLS | Row-Level Security, aturan database yang membatasi baris data yang dapat diakses. |
| MVP | Minimum Viable Product, versi awal dengan fitur inti untuk diuji. |
| PRD | Product Requirements Document, dokumen tujuan, pengguna, scope, dan kebutuhan produk. |
| PWA | Progressive Web App, website yang dapat memberi pengalaman mirip aplikasi pada perangkat yang mendukung. |
| Telemetry | Data aktivitas sistem, misalnya klik tombol pembelian. |
| Outbound click | Klik yang mengarahkan pengunjung keluar website ke marketplace/WhatsApp. |
| Revision | Versi perubahan listing yang menunggu persetujuan. |
| KI | Kekayaan Intelektual, termasuk paten/paten sederhana. |

---

# 22. REFERENSI DOKUMEN DAN TEKNIS

## 22.1 Dokumen sumber proyek

1. *Template Isian Substansi Proposal Mahasiswa Berdampak: Program Aksara Mahasiswa – Skema Aksara Peduli*, dokumen 21 halaman yang diberikan tim. Bagian utama: profil mitra dan konteks program; permasalahan/solusi pemasaran; metode pelaksanaan; teknologi dan KI; jadwal serta kegiatan mahasiswa.
2. *Product Requirements Document (PRD) – Banyurejo Livestock Hub*, Rafael Mahardika Arya Dewamurti dan Satya Wira Pramudita, Draft v0.1, 1 Desember 2026.
3. *PRD-AKSARA-FKH-UGM-001 – Aksara Peduli Research Showcase & Promotional Livestock Marketplace*, Satya Wira Pramudita, Version 1.0 Draft for Client Sign-Off, 1 Desember 2026.
4. Referensi visual AgrovA yang dikirim pengguna, hanya digunakan sebagai arahan mood/visual composition.

## 22.2 Dokumentasi vendor (akses dan batas dapat berubah)

- Vercel Terms of Service – https://vercel.com/legal/terms
- Vercel Hobby Plan – https://vercel.com/docs/plans/hobby
- Supabase Free Project Pausing – https://supabase.com/docs/guides/platform/free-project-pausing
- Supabase Production Checklist – https://supabase.com/docs/guides/deployment/going-into-prod
- Cloudflare R2 Pricing – https://developers.cloudflare.com/r2/pricing/
- Gemini API Pricing and data-use tier notes – https://ai.google.dev/gemini-api/docs/pricing
- Google Stitch introduction – https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/

> Kuota, harga, syarat komersial, fitur platform, dan kebijakan privasi dapat berubah. Periksa kembali dokumentasi resmi pada saat pemilihan/deployment layanan.

---

## STATUS DOKUMEN

**Draft v1.1 – Consolidated for stakeholder consultation.** Dokumen ini menggabungkan kebutuhan produk dari PRD Rafael dan spesifikasi teknis dari PRD Satya. Dokumen belum menjadi persetujuan final dari tim peneliti FKH UGM, pemegang KI, kelompok ternak, atau pihak penyedia layanan hosting. Semua item dalam Decision Register perlu dibahas sebelum fitur bersyarat diimplementasikan atau website diluncurkan untuk penggunaan publik.
