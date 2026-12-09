# BANYUREJO LIVESTOCK HUB — TECHNICAL & PRODUCT DECISION REGISTER

**Document ID:** PRD-AKSARA-FKH-UGM-001-DR  
**Version:** 1.0  
**Status:** For stakeholder consultation  
**Owners:** Rafael Mahardika Arya Dewamurti & Satya Wira Pramudita

This register captures unresolved decisions identified while merging the two PRDs. The default column describes the safest implementation behavior until the appropriate stakeholder has approved a decision.

| ID | Topic | Current source positions | Safe default | Decision owner | Evidence required to close |
|---|---|---|---|---|---|
| D-01 | Pupuk organik scope | Proposal and Rafael PRD mention training/marketing; Satya PRD excludes it from MVP. | Keep outside MVP; add later only after approval. | Product owners + group representatives | Written scope decision and complete product information. |
| D-02 | Tali Medis commercial sale | Proposal describes technology transferred as an asset to Sedyo Makmur; Satya PRD adds marketplace route. | Research showcase only; hide buy CTAs. | FKH research lead + UGM KI/commercialization authority | Written commercial permission, producer, price/stock, guarantee, service/training, and official listing URL. |
| D-03 | Estrus/IB device pre-order | Proposal describes technology transferred to Sedyo Manunggal; Satya PRD adds pre-order CTA. | Research showcase only; no pre-order action. | FKH research lead + producer + designated professor | Approval, manufacturing capacity, lead time, price or quote policy, support, contact consent, and ordering SOP. |
| D-04 | Patented device material | Early note says acrylic and 3D printing, proposal's Tali Medis describes webbing polyester and metal components; estrus/IB patent describes a stainless sleeve, camera, cable and monitor. | Do not add acrylic/3D-printing as final spec until mapped to a component and confirmed. | FKH product/research team | Bill of materials, final drawing, component photos, final prototype/spec sheet. |
| D-05 | “2 sak / 200 kg” | Early note only; product and unit interpretation unclear. | Treat as unknown; not public inventory. | Group marketing PIC | Product name, whether 2 sacks per group, total weight, pack weight, current stock and date. |
| D-06 | Forgotten product | Initial verbal note says one product name was forgotten. | Do not infer. | Group marketing PIC | Confirmed product name, producer, category, and selling status. |
| D-07 | Individual cattle owner | Satya PRD states individually rented barn patches and individual animal ownership. | Each live-cattle listing requires actual owner identity and consent; group affiliation is not ownership. | Cattle owner + group PIC | Owner confirmation, consent to publish name/contact, verified WhatsApp. |
| D-08 | WhatsApp auth | Satya PRD asks active WhatsApp number and verification. | Use Google/email auth plus admin manual verification until official WhatsApp Business API/provider/webhook is configured. Do not mark number auto-verified from a `wa.me` click. | Technical owners + group admin | Provider choice, webhook flow, verification tests, cost and privacy review. |
| D-09 | WhatsApp owner/professor routing | Owner-specific and professor PO number required by Satya PRD. | Store destinations in protected settings; route on server; no hardcoded or publicly queryable number. | Actual owner / professor / group admin | Contact consent, verified number, owner mapping and message template. |
| D-10 | AI translation privacy | Satya PRD proposes Gemini free tier; current Gemini pricing says free tier content may be used to improve products. | Use AI only on public, non-sensitive copy; human review mandatory; support manual translation fallback. | Technical owners + FKH | Provider terms, model selection, data classification and reviewer workflow. |
| D-11 | Vercel deployment | Satya PRD proposes Vercel Hobby; Vercel Hobby terms limit use to personal/non-commercial. | Do not deploy commercial promotional website on Hobby. Evaluate paid commercial-compatible host or another provider. | Technical owners + program budget owner | Hosting choice, current terms, cost estimate, domain, framework support. |
| D-12 | Supabase Free production | Satya PRD proposes Free tier and 12-hour keep-alive. Supabase Free may pause low-activity projects and lacks downloadable backups. | Use Free for prototype/staging only unless owner explicitly accepts pause/backup risk; do not promise keep-alive guarantees. | Technical owners + program budget owner | Backup/restore plan, uptime needs, traffic estimate, cost and owner. |
| D-13 | R2 free tier | Satya PRD estimates 10GB and free egress. R2 also has operation limits and overage charges; rates may change. | Quota alerts, storage cleanup, image compression, cost monitoring and migration path. | Technical owners | Expected media size/traffic and budget cap. |
| D-14 | Number of public team profiles | PRD mentions 3 lecturers and 20 multidisciplinary students; names/photos/roles not attached. | Use only profiles with approved bio/photo and correct role. | FKH + each individual | Approved roster and publication consent. |
| D-15 | Research device “AI” naming | Technical PRD labels device as “Camera AI Aid”; proposal describes camera sensor and monitor, not necessarily AI. | Use neutral validated name “Alat Bantu Deteksi Estrus dan IB” until AI function is verified. | FKH research lead | Confirmation of whether AI inference is actually performed and approved wording. |
| D-16 | Commercial target 20% or 40% | Proposal contains placeholders/varied targets; Satya PRD states 20–40%. | Track baseline first; do not promise one percentage until group/proposal owner confirms. | Program lead + group representatives | Baseline period, metric definition, target percentage and reporting dates. |
| D-17 | Admin structure | PRD calls for team admins and separate group access; group capacity unknown. | Define super-admin plus group-scoped admins/sellers; at least one primary/backup only if groups can appoint them. | Program team + group chairs | Names/roles, recovery contact, term handover and account ownership. |
| D-18 | Public livestock health details | Satya asks for health/deworming and reproductive summaries; PRD Rafael cautions private data. | Publish only minimum, verified, owner-consented summaries; never expose raw internal medical/reproduction records. | FKH + owner | Approved schema, data access policy, privacy wording. |
| D-19 | Marketplace official URLs | URLs not supplied in PRD. | Buttons hidden until valid HTTPS URL is entered and tested. | Group marketing PIC | Official store identity, account ownership and product URLs. |
| D-20 | Official brand, name and assets | Banyurejo Livestock Hub is a working name; logo and group photos not finalized. | Use a neutral draft wordmark; mark placeholders; do not fabricate logo/official identity. | Both groups + FKH/program lead | Approved brand, logo, photo permission and contact. |

## Sign-off record

| Reviewer | Name / role | Decision / notes | Date | Signature / approval reference |
|---|---|---|---|---|
| FKH research lead |  |  |  |  |
| Group Sedyo Makmur representative |  |  |  |  |
| Group Sedyo Manunggal representative |  |  |  |  |
| Program lead / Aksara representative |  |  |  |  |
| Technical owners | Rafael / Satya |  |  |  |
