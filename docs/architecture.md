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

- `app/[locale]`: public pages and bilingual routes.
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
| `pending_seller` | Can log in only to onboarding/pending state; cannot mutate listings. |
| `seller` | Can manage own listings within assigned partner group, submit revisions, and update availability for allowed category statuses. |
| `admin` | Seller authorization, content review, CMS, analytics, health. Cannot update protected commercial settings. |
| `super_admin` | All admin capabilities plus protected contacts and research-product commercialization settings. |

Authorization is enforced server-side in route handlers and protected server components. SQLite does not provide PostgreSQL Row-Level Security; do not expose SQLite to clients or rely on frontend checks for permissions.

## Data flows

### Seller listing

1. Seller registers and provides an Indonesian WhatsApp number and partner group.
2. Admin verifies the number and approves the seller account.
3. Seller creates a cattle or complete-feed listing in Bahasa Indonesia.
4. Images are checked, resized, and converted to WebP by Sharp.
5. A new listing or revision is stored as `pending_review`; it is not publicly visible.
6. Admin reviews the content and can generate English translation if Gemini is configured. Manual editing remains available.
7. Approval publishes the reviewed data; rejection/revision requests remain private.
8. Seller may change availability using the restricted category-specific toggle.

### Livestock-owner contact

1. Seller submits true owner identity, WhatsApp, and records consent.
2. Admin reviews the listing and separately confirms owner contact verification.
3. Public product response only exposes owner name/group, not the raw phone number.
4. A server-side redirect endpoint checks publication, availability, consent, and verification before redirecting to `wa.me`.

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
