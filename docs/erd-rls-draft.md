# BANYUREJO LIVESTOCK HUB — DRAFT ERD & DATABASE ACCESS DESIGN

**Version:** 0.1 — aligned with Consolidated PRD v1.1  
**Status:** Architecture proposal; requires technical and stakeholder review

## 1. Modeling principles

1. Separate **who creates a listing** from **who owns the animal** and **which group the product is affiliated with**.
2. Separate listing moderation status from product availability.
3. Keep public catalogue data separate from private contact/health information.
4. Store product edits as revisions; do not replace a published version until approval.
5. Use normalized category detail tables for live cattle and feed; innovation details have a separate commercialization state.
6. Use Supabase RLS as a second authorization layer, in addition to server-side checks.
7. Do not expose `service_role` access or private contact fields to browser clients.

## 2. Mermaid ERD (logical draft)

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : has
  PROFILES ||--o{ GROUP_MEMBERSHIPS : joins
  PARTNER_GROUPS ||--o{ GROUP_MEMBERSHIPS : contains
  PROFILES ||--o| SELLER_PROFILES : seller_profile
  PROFILES ||--o{ OWNER_PROFILES : may_manage
  PARTNER_GROUPS ||--o{ PRODUCTS : affiliated
  CATEGORIES ||--o{ PRODUCTS : categorizes
  PROFILES ||--o{ PRODUCTS : submitted_by
  OWNER_PROFILES ||--o{ PRODUCTS : actual_owner
  PRODUCTS ||--o{ PRODUCT_REVISIONS : has
  PRODUCTS ||--o{ PRODUCT_MEDIA : has
  PRODUCTS ||--o{ MARKETPLACE_LINKS : has
  PRODUCTS ||--o| LIVESTOCK_DETAILS : cattle_details
  PRODUCTS ||--o| FEED_DETAILS : feed_details
  PRODUCTS ||--o| INNOVATION_DETAILS : innovation_details
  PRODUCT_REVISIONS ||--o{ REVIEW_ACTIONS : reviewed_by
  PROFILES ||--o{ REVIEW_ACTIONS : reviewer
  PROFILES ||--o{ AUDIT_LOGS : actor
  PRODUCTS ||--o{ OUTBOUND_CLICK_EVENTS : clicked
  PRODUCTS ||--o{ INQUIRIES : receives
  PARTNER_GROUPS ||--o{ ACTIVITIES : owns
  PROFILES ||--o{ TEAM_MEMBERS : linked_user_optional
  CMS_PAGES ||--o{ PAGE_TRANSLATIONS : translated_as
  PROFILES ||--o{ PAGE_VIEW_EVENTS : visitor_pseudonym_optional
```

The diagram is conceptual. `AUTH_USERS` is Supabase Auth-managed and should not be directly mutated by ordinary application SQL. Some relationships may be represented by join tables or server-only foreign keys after implementation review.

## 3. Suggested tables and important fields

### 3.1 `profiles`

| Field | Type / purpose |
|---|---|
| `id` | UUID PK, references `auth.users.id` |
| `display_name` | Public/admin display name |
| `email` | Optional; use auth provider as source of truth where possible |
| `role` | `seller` (default active upon registration), `admin`, `super_admin`, optionally `content_reviewer` |
| `account_status` | `active` (default upon registration), `suspended`, `revoked` |
| `preferred_locale` | `id` or `en` |
| `created_at`, `updated_at` | Timestamps |

Do not trust role values from user-editable metadata. Role promotion must be server/admin controlled and reflected in DB policy.

### 3.2 `partner_groups`

| Field | Type / purpose |
|---|---|
| `id` | UUID PK |
| `slug` | Unique: `sedyo-makmur`, `sedyo-manunggal`, etc. |
| `name_id`, `name_en` | Localized names |
| `description_id`, `description_en` | Approved group description |
| `group_type` | `farmer_group`, `institution`, `project_team` |
| `is_public`, `is_active` | Publication/operational flags |

### 3.3 `group_memberships`

`id`, `user_id`, `group_id`, `membership_role`, `verification_status`, `verified_by`, `verified_at`, `created_at`.

Memberships define which seller/admin can manage a group's listings. A seller may be in one or more groups only when explicitly approved.

### 3.4 `seller_profiles`

`id`, `user_id` (unique), `whatsapp_number_encrypted`, `whatsapp_last4`, `whatsapp_verification_status`, `whatsapp_verified_at`, `onboarding_note`, `created_at`, `updated_at`.

Store encrypted phone data server-side if possible. A masked display is preferred in admin tables. Do not return full numbers to public client queries.

### 3.5 `owner_profiles`

`id`, `display_name`, `partner_group_id`, `whatsapp_number_encrypted`, `whatsapp_last4`, `consent_status`, `consent_recorded_at`, `verification_status`, `verified_by`, `verified_at`, `created_by`, `created_at`, `updated_at`.

The owner profile represents the actual livestock owner. It is not necessarily the seller account that created the listing. The owner may be created/managed by a designated kader on behalf of the owner only with consent.

### 3.6 `categories`

`id`, `slug`, `name_id`, `name_en`, `cta_policy`, `commercialization_required`, `is_active`, `sort_order`.

Seed the MVP four categories. Pupuk organik remains inactive/backlog until a scope decision is approved.

### 3.7 `products`

Core fields:
- `id`, `slug`, `category_id`, `partner_group_id`;
- `created_by_user_id`, `owner_profile_id` nullable;
- `title_id`, `description_id`, `title_en`, `description_en`;
- `price_amount_idr` nullable, `price_type` (`fixed`, `negotiable`, `contact_for_quote`);
- `moderation_status`, `availability_status`;
- `commercialization_status` for research-device categories;
- `is_featured`, `public_visibility`, `published_at`, `created_at`, `updated_at`.

Constraints:
- `owner_profile_id` required for live cattle categories (`pedet-sapi`, `pejantan-sapi`, `indukan-sapi`).
- `owner_profiles.contact_seller_id` (nullable FK → `users.id`) links a listing's Contact Person directly to either the logged-in seller or another active seller selected via the authenticated seller search bar (`/api/seller/contacts`).
- `availability_status = SOLD` disables inquiry CTA.
- Commercial category CTA cannot be active unless `commercialization_status = APPROVED` and a valid external destination exists.
- Only approved, published revisions supply public content.

### 3.8 Category detail tables

**`livestock_details`**: `product_id` PK/FK, `cattle_code`, `ear_tag`, `breed`, `sex`, `age_months`, `body_weight_kg`, `weight_measured_at`, `health_summary_public`, `reproductive_summary_public`, `dam_sire_note`, `barn_patch_reference`, `data_verified_by`, `data_verified_at`.

**`feed_details`**: `product_id` PK/FK, `net_weight_kg`, `ingredients_public`, `nutrition_highlights_public`, `target_livestock`, `feeding_instructions_public`, `storage_instructions_public`, `batch_code` nullable.

**`innovation_details`**: `product_id` PK/FK, `patent_number`, `patent_holder`, `inventor_credits`, `technical_summary_public`, `safety_note`, `operator_requirement_note`, `commercialization_status`, `commercial_approval_reference`, `lead_time_days` nullable.

### 3.9 `product_revisions`

`id`, `product_id`, `submitted_by`, `revision_no`, `status`, `content_snapshot_json`, `admin_feedback`, `submitted_at`, `reviewed_by`, `reviewed_at`, `published_at`.

The snapshot stores the complete proposed public content for that revision. After approve, the application copies the approved fields into the product's current public version in one transaction or points the product to the approved revision. The old public revision remains recoverable.

### 3.10 Media and external links

**`product_media`**: `id`, `product_id`, `revision_id` nullable, `storage_key`, `mime_type`, `file_size_bytes`, `width`, `height`, `alt_text_id`, `alt_text_en`, `sort_order`, `created_by`, `created_at`.

**`marketplace_links`**: `id`, `product_id`, `channel` (`shopee`, `tokopedia`, `other`), `destination_url`, `validation_status`, `last_checked_at`, `is_active`, `created_at`.

**`external_contacts`**: `id`, `contact_type` (`owner_whatsapp`, `professor_preorder`, `group_public`), `owner_profile_id` nullable, `partner_group_id` nullable, `phone_encrypted`, `phone_last4`, `consent_status`, `is_active`, `created_at`, `updated_at`.

Keep private destination resolution server-side. If the application needs to redirect a visitor, the redirect route should resolve the contact based on an approved record rather than expose raw contact fields from a public API response.

### 3.11 CMS, team, and program content

- `cms_pages`: page key, visibility, status, owner/approver, slug.
- `page_translations`: page id, locale, title, body, SEO fields, approval state.
- `activities`: group, title (ID/EN), summary (ID/EN), body, media, event date, publication state. Public `SELECT` allowed only where `is_published = 1`; `INSERT`, `UPDATE`, and `DELETE` restricted exclusively to `super_admin`.
- `team_members`: name, role, discipline, bio, photo, display order, publication consent, approval state.

### 3.12 Review, audit, and analytics

- `review_actions`: revision, reviewer, action, note, timestamp.
- `audit_logs`: actor, action, entity type/id, sanitized before/after, request id, timestamp.
- `outbound_click_events`: product, channel, category, group, locale, timestamp, anonymous/rotating visitor key if used, request id.
- `page_view_events`: page, locale, timestamp, privacy-preserving visitor key, referrer domain where appropriate.
- `inquiries`: optional manual entry with listing, owner/group, channel, inquiry date, status, outcome; do not infer inquiry from click.
- `system_health_snapshots`: provider, check type, status, measurement, measured_at; values must come from actual provider/API or show N/A.

## 4. Listing state model

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> PENDING_REVIEW: seller submits
  PENDING_REVIEW --> NEEDS_REVISION: admin requests changes
  NEEDS_REVISION --> PENDING_REVIEW: seller resubmits
  PENDING_REVIEW --> REJECTED: admin rejects
  PENDING_REVIEW --> PUBLISHED: admin approves
  PUBLISHED --> PENDING_REVIEW: seller submits a new revision
  PUBLISHED --> ARCHIVED: admin archives
```

Availability is independent:

```mermaid
stateDiagram-v2
  [*] --> AVAILABLE
  AVAILABLE --> SOLD: seller/admin marks sold
  SOLD --> AVAILABLE: seller/admin reopens listing
  AVAILABLE --> OUT_OF_STOCK: product stock exhausted
  OUT_OF_STOCK --> AVAILABLE: stock replenished
  PREORDER_OPEN --> PREORDER_CLOSED: order window closed
```

A published product can be SOLD or OUT_OF_STOCK. An approved research device can have a separate commercialization state, and only approved items may expose sales CTAs.

## 5. RLS / authorization matrix (draft)

Legend: `R` = read, `C` = create, `U` = update, `D` = delete/archive. All roles also remain subject to column-level data minimization and server-side validation.

| Data | Visitor | Pending seller | Seller | Group admin | Super admin | FKH reviewer |
|---|---|---|---|---|---|---|
| Published public groups/pages | R | R | R | R | R/U | R/review |
| Published products | R | R | R | R | R/U | R |
| Own draft/revision | - | R own limited | R/C/U own | R/C/U assigned | R/U | R if assigned |
| Other seller draft | - | - | - | R assigned group | R | R if assigned |
| Owner private WhatsApp | Only through rate-limited redirect; never raw query | Own limited | Owner or authorized listing only | R assigned scope, masked by default | R for support, audited | No by default |
| Seller accounts | - | R own pending status | R own profile | R assigned group / authorize if permission delegated | R/C/U/D | R assigned only |
| Marketplace links | R active public link | R | R; edit own via revision | R/C/U assigned group | R/C/U | R |
| Innovation commercialization approval | R public state | - | - | R | U by authorized super admin only | R/recommend approval |
| Audit logs | - | - | own limited events | R assigned group | R all | R related content approval |
| Analytics | aggregate public-safe only if desired | - | own listing aggregate only if enabled | R assigned group | R all/export | limited program report |
| System health/secrets | - | - | - | status only | health status; secrets never queryable in UI | - |

## 6. Mandatory RLS rules

1. Visitors can read only rows with `moderation_status = PUBLISHED`, `public_visibility = true`, and approved public content.
2. Pending sellers cannot write product or media records.
3. Sellers can create draft/revision records only for their assigned group and only if account status is ACTIVE.
4. Sellers may update only listings they created or listings explicitly assigned to them; ownership of an animal remains separate.
5. Seller updates to public fields create a revision; the seller must not directly mutate the live public product snapshot.
6. Sellers may toggle availability only for an authorized published listing; action is audited.
7. Group admins are scoped to their assigned partner group. Do not use client-provided group ID as proof of authorization.
8. Only authorized admins can approve/reject/publish product revisions.
9. Innovation commercial approvals require a special permission; ordinary group admin cannot enable commercial sale by mistake.
10. Owner phone and professor phone are never available to anonymous table queries. Use a server-side contact resolution route with authorization, consent, rate limiting, and audit/telemetry.
11. Audit logs should be append-only to normal application roles. Corrections require privileged controlled procedure.
12. Analytics tables expose aggregate views only where possible; no public access to raw visitor keys or private details.
13. Service-role key is server-only; it must not be embedded in client bundles or used as a shortcut to bypass the entire authorization model.
14. Test each policy under visitor, pending, seller from group A, seller from group B, admin, super admin, and reviewer identities.

## 7. Indexes and constraints to consider

- Unique `partner_groups.slug`, `categories.slug`, `products.slug`.
- Index on products `(moderation_status, public_visibility, availability_status)`.
- Index on products `(category_id, partner_group_id)`.
- Index on `products.updated_at` and `published_at`.
- Index on `product_revisions(product_id, submitted_at desc)`.
- Index on `group_memberships(user_id, group_id, verification_status)`.
- Index on outbound events `(occurred_at, channel, category_id, partner_group_id)`.
- Indexes on owner and seller profile foreign keys.
- Check constraints for positive age/weight and valid price types.
- Foreign-key delete policies should restrict deleting products with audit/revision history; use archive/soft-delete for business records.

## 8. Open technical decisions before migrations

- Exact Supabase vs alternative PostgreSQL host and operational tier.
- Encryption approach and key rotation for WhatsApp contact values.
- Which fields are allowed in the public livestock health/reproduction summary.
- Whether FKH reviewer will use a product account or approve content externally.
- Whether analytics stores anonymous visitor IDs or aggregate counters only.
- Which status transitions require a second approver for research device commercialization.
- Whether `products` contains both commercial items and research showcase items, or a separate `innovations` domain is preferable.

These choices should be finalized in the architecture review before database migrations are declared stable.
