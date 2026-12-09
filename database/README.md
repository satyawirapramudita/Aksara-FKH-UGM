# Database

`schema.sql` adalah sumber skema untuk database SQLite lokal. File `banyurejo.sqlite` yang disertakan adalah database dasar yang sudah memiliki tabel, kelompok mitra, kategori, dan pengaturan default. Jalankan `npm run db:seed` untuk menambahkan akun serta listing demo.

## Perintah

```bash
npm run db:init
npm run db:seed
```

Untuk reset lokal (menghapus database yang sedang dipakai):

```bash
npm run db:reset
npm run db:init
npm run db:seed
```

Jangan reset database yang menyimpan data kelompok sebenarnya.

## Tables

- `partner_groups`, `users`, `owner_profiles`
- `categories`, `products`, `product_media`, `marketplace_links`
- `product_revisions`, `review_actions`
- `activities`, `team_members`, `cms_pages`
- `system_settings`, `outbound_click_events`, `page_view_events`, `audit_logs`, `inquiries`

Local SQLite tidak menerapkan RLS. Kontrol hak akses dilakukan oleh route handler di server. Untuk PostgreSQL/Supabase, baca `POSTGRES_RLS_REFERENCE.sql` sebagai bahan migrasi yang wajib ditinjau ulang.
