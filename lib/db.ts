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
  global.__banyurejoDb = db;
  return db;
}

export function audit(actorId: string | null, action: string, entityType: string, entityId?: string | null, detail: Record<string, unknown> = {}) {
  const db = getDb();
  db.prepare(`INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(crypto.randomUUID(), actorId, action, entityType, entityId || null, JSON.stringify(detail));
}
