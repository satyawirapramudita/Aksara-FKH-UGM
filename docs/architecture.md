# Architecture & Runtime Notes

## Ringkasan

Banyurejo Livestock Hub adalah aplikasi web Next.js dengan dua area utama: halaman publik (profil program/mitra, showcase penelitian, dan katalog promosi) serta portal privat untuk penjual dan admin. API dijalankan melalui Next.js Route Handlers sehingga frontend dan backend aplikasi berada dalam satu proyek.

## Logical architecture

```mermaid
flowchart TD
  V[Visitor / Buyer] --> WEB[Next.js Public Pages]
  S[Farmer / Seller] --> SELLER[Seller Portal]
  A[Admin / Super Admin] --> ADMIN[Admin Portal]
  WEB --> API[Next.js Route Handlers]
  SELLER --> API
  ADMIN --> API
  API --> AUTH[JWT Session + Role Checks]
  API --> DB[(SQLite / better-sqlite3)]
  API --> IMG[Image Processing: Sharp]
  IMG --> LOCAL[Local public/uploads]
  IMG -. optional .-> R2[Cloudflare R2]
  ADMIN -. optional .-> GEM[Gemini translation API]
  API -. outbound .-> EXT[WhatsApp / Shopee / Tokopedia]
```

## Repository layers

- `app/[locale]`: public pages (**Bahasa Indonesia only** via `/id`; non-Indonesian locales redirect to `/id`) organized into 4 primary sections:
  - **Home** (`/[locale]`): Aksara (Tim, Tujuan, Riset, Kolaborasi).
  - **Kolaborator** (`/[locale]/partners`): Sedyo Makmur & Sedyo Manunggal.
  - **Kegiatan** (`/[locale]/activities`): Dokumentasi kegiatan Aksara.
  - **Produk** (`/[locale]/products`): Pedet (termasuk Pejantan & Indukan), Pakan (`Complete Feed`), Inseminator (`Alat Deteksi Estrus & IB`), dan Tali Medis.
- `app/seller`: authenticated farmer workflow.
- `app/admin`: admin and super-admin workspace.
- `app/api`: server-side API endpoints; authorization and validation happen here.
- `components`: reusable visual components and interactive clients.
- `lib/auth.ts`: session creation, session lookup, and role guards.
- `lib/db.ts`: SQLite connection, schema bootstrap, and audit helper.
- `lib/queries.ts`: public product and CMS queries.
- `database/schema.sql`: canonical local SQLite schema.
- `scripts`: database initialization, seed, and reset.

## Roles and permissions

| Role | Capability |
|---|---|
| `visitor` | Public pages, browse and outbound actions. No account required. |
| `seller` | New seller accounts are active immediately upon registration (no admin approval gate). Can manage own livestock listings (**Pedet**, **Pejantan**, **Indukan**) within assigned partner group and toggle availability. |
| `admin` | Seller management, product governance (post-publish livestock + admin products), analytics, health. Cannot access CMS, Activities CRUD, or protected commercial settings. |
| `super_admin` | All `admin` capabilities **plus** exclusive access to **CMS visibility control** (show/hide 6 public page keys; text content edits are hardcoded in source), CRUD for **Activities (Kegiatan)** articles (`/admin/activities`), protected contacts, and research-product commercialization settings. |

Authorization is enforced server-side in route handlers and protected server components. SQLite does not provide PostgreSQL Row-Level Security; do not expose SQLite to clients or rely on frontend checks for permissions.

## Data flows

### Seller listing (Pedet, Pejantan, Indukan — Direct Publish + Admin Governance)

1. Seller registers with name, Indonesian WhatsApp number (required), optional email, and partner group; account is immediately active (`seller`, `active`) with no admin approval wait, and seller can log in directly using WhatsApp number (or email if provided).
2. Admin retains post-registration governance (can adjust partner group or suspend/revoke accounts if needed).
3. Active seller creates or updates a livestock listing (**Pedet**, **Pejantan**, or **Indukan**) via the 3-step form in Bahasa Indonesia (contact defaults automatically to the seller account).
4. Images are checked, resized, and converted to WebP by Sharp.
5. New livestock listings (**Pedet**, **Pejantan**, **Indukan**) and updates publish **directly (`published`, `public_visibility = 1`)** to the homepage and catalog without blocking on admin review, while still recording a revision snapshot (`product_revisions`) and `audit_logs` entry.
6. **Admin retains full post-publish management**: admins can edit copy/specs, generate/review English translations, toggle availability, or archive/unpublish any livestock listing at any time.
7. Non-livestock categories (`complete-feed`, `tali-medis`, `alat-deteksi-estrus-ib`) are managed exclusively by admins.
8. Seller may toggle livestock availability (`available` / `sold`) at any time with confirmation.

### Livestock-owner contact (Self or Other Active Seller as Contact Person)

1. By default, a seller's livestock listing uses the logged-in seller's own account (`users.display_name` & `users.whatsapp_number`) as Contact Person.
2. Optionally, the seller can select **"Pilih Seller Lain sebagai Contact Person"**, which opens an authenticated search bar (`GET /api/seller/contacts?q=...`) querying active `seller` accounts from the database (returning `id`, `displayName`, `partnerGroupName`, and masked WhatsApp number; raw numbers are resolved server-side only).
3. On submit (`POST /api/products` or `PUT /api/products/[id]`), the server validates the selected `contactSellerId`, records `owner_profiles.contact_seller_id` along with resolved name/WhatsApp and consent status, and logs an audit entry. Whenever a seller updates their account profile (`PATCH /api/seller/profile`), the updated name and WhatsApp number **automatically cascade** to all listings referencing that account as Contact Person.
4. Public product responses only expose the Contact Person's display name and partner group, never the raw phone number; `/api/outbound/owner/[productId]` redirects to `wa.me` server-side.

### Research innovation commercialization

Tali Medis and the estrus/AI device are initialized as research showcase entries. Commercial purchase/pre-order is disabled in seed data. Super-admin settings require an approval reference and configured contact/link before activating the corresponding route. Demo records cannot create live outbound transaction CTAs.

### Marketplace click measurement

Public localized page views are recorded through the locale layout. Public CTA events are recorded as outbound clicks, including the configurable group-contact WhatsApp redirect. A click measures intent/interest, not completed payment or sale. Completed sales need separate confirmation from the farmer/group administrator.

## Database strategy

Local MVP uses SQLite (`database/banyurejo.sqlite`) via `better-sqlite3`. The database file is intended for local development, controlled demo, or single-instance hosting with persistent disk. For multi-instance deployment, migrate to PostgreSQL, add Supabase-compatible RLS policies, backup/restore, and connection pooling. `docs/erd-rls-draft.md` and `database/POSTGRES_RLS_REFERENCE.sql` are migration guidance only; these policies are not active in the local SQLite adapter.

## Optional external integrations

- **Google OAuth:** enable only after setting client ID/secret and configuring the callback URL.
- **Gemini:** server-only key, used to draft English translations. Human review remains mandatory.
- **Cloudflare R2:** optional image storage. Without the full R2 configuration, local files are stored under `public/uploads`.
- **WhatsApp:** outbound `wa.me` redirects only; this project does not send OTP messages or run a WhatsApp Business webhook.
- **Shopee/Tokopedia:** external product links only; no cart, checkout, payment, order sync, or shipping calculation.

## Runtime and deployment constraints

SQLite and local uploads require persistent storage. Serverless ephemeral filesystems are not appropriate without an external database/storage adapter. Before a public production launch, use a production-eligible hosting plan, HTTPS, secret rotation, backup, logging/monitoring, privacy review, rate limiting, and a documented incident/restore procedure. No zero-cost or unlimited-uptime guarantee is made.
