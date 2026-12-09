import './load-env';
import fs from 'node:fs';
import path from 'node:path';
const configured = process.env.DATABASE_PATH || './database/banyurejo.sqlite';
const file = path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured);
for (const suffix of ['', '-wal', '-shm']) { try { fs.unlinkSync(file + suffix); } catch {} }
console.log('Database removed. Run npm run db:init && npm run db:seed.');
