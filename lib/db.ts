import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

declare global { var __banyurejoDb: Database.Database | undefined }

export function getDb() {
  if (global.__banyurejoDb) return global.__banyurejoDb;
  const configured = process.env.DATABASE_PATH || './database/banyurejo.sqlite';
  const dbPath = path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured);
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
  db.exec(fs.readFileSync(schemaPath, 'utf8'));
  const userColumns = db.prepare(`PRAGMA table_info(users)`).all() as any[];
  if (!userColumns.some((c:any) => c.name === 'google_subject')) { try { db.exec(`ALTER TABLE users ADD COLUMN google_subject TEXT`); } catch {} }
  const ownerColumns = db.prepare(`PRAGMA table_info(owner_profiles)`).all() as any[];
  if (!ownerColumns.some((c:any) => c.name === 'contact_seller_id')) { try { db.exec(`ALTER TABLE owner_profiles ADD COLUMN contact_seller_id TEXT REFERENCES users(id)`); } catch {} }
  const actColumns = db.prepare(`PRAGMA table_info(activities)`).all() as any[];
  if (!actColumns.some((c:any) => c.name === 'image_caption')) { try { db.exec(`ALTER TABLE activities ADD COLUMN image_caption TEXT NOT NULL DEFAULT ''`); } catch {} }
  if (!actColumns.some((c:any) => c.name === 'gallery_urls_json')) { try { db.exec(`ALTER TABLE activities ADD COLUMN gallery_urls_json TEXT NOT NULL DEFAULT '[]'`); } catch {} }
  const cmsColumns = db.prepare(`PRAGMA table_info(cms_pages)`).all() as any[];
  if (!cmsColumns.some((c:any) => c.name === 'is_visible')) { try { db.exec(`ALTER TABLE cms_pages ADD COLUMN is_visible INTEGER NOT NULL DEFAULT 1`); } catch {} }
  const prodColumns = db.prepare(`PRAGMA table_info(products)`).all() as any[];
  if (!prodColumns.some((c:any) => c.name === 'price_unit')) { try { db.exec(`ALTER TABLE products ADD COLUMN price_unit TEXT`); } catch {} }
  const ensureCms = db.prepare(`INSERT OR IGNORE INTO cms_pages (id,page_key,title_id,is_visible) VALUES (?,?,?,1)`);
  [
    ['cms-about-program', 'about-program', 'Tentang Program'],
    ['cms-sedyo-makmur', 'sedyo-makmur', 'Profil Sedyo Makmur'],
    ['cms-sedyo-manunggal', 'sedyo-manunggal', 'Profil Sedyo Manunggal'],
    ['cms-banyurejo', 'banyurejo', 'Profil Kalurahan Banyurejo'],
    ['cms-research', 'research', 'Riset & Inovasi'],
    ['cms-contact', 'contact', 'Kontak Resmi'],
  ].forEach(([id, key, title]) => ensureCms.run(id, key, title));
  // Ensure canonical Padukuhan addresses for partner livestock groups
  db.prepare(`UPDATE partner_groups SET location=? WHERE slug='sedyo-makmur'`).run('Padukuhan Nglengsi Wetan, Kalurahan Banyurejo, Kapanewon Tempel, Sleman');
  db.prepare(`UPDATE partner_groups SET location=? WHERE slug='sedyo-manunggal'`).run('Padukuhan Nglengsi Kulon, Kalurahan Banyurejo, Kapanewon Tempel, Sleman');
  // Ensure seller-managed livestock categories (Pedet, Pejantan, Indukan) exist idempotently
  const ensureCat = db.prepare(`INSERT OR IGNORE INTO categories (id,slug,name_id,name_en,sort_order,is_active,commercialization_required) VALUES (?,?,?,?,?,?,0)`);
  ensureCat.run('cat-cattle', 'pedet-sapi', 'Pedet', 'Calves', 1, 1);
  ensureCat.run('cat-bull', 'pejantan-sapi', 'Pejantan', 'Bulls', 2, 1);
  ensureCat.run('cat-cow', 'indukan-sapi', 'Indukan', 'Cows / Dams', 3, 1);
  global.__banyurejoDb = db;
  return db;
}

export function audit(actorId: string | null, action: string, entityType: string, entityId?: string | null, detail: Record<string, unknown> = {}) {
  const db = getDb();
  db.prepare(`INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(crypto.randomUUID(), actorId, action, entityType, entityId || null, JSON.stringify(detail));
}
