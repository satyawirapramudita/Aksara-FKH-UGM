import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';

const ALLOWED_PAGE_KEYS = [
  'about-program',
  'sedyo-makmur',
  'sedyo-manunggal',
  'banyurejo',
  'research',
  'contact',
] as const;

const visibilitySchema = z.object({
  pageKey: z.enum(ALLOWED_PAGE_KEYS),
  isVisible: z.boolean(),
});

/**
 * GET /api/admin/cms
 * Super Admin only: returns visibility state (show/hide) of the 6 public page keys.
 */
export async function GET() {
  const u = await requireRole(['super_admin']);
  if (!u) {
    return NextResponse.json({ error: 'Akses ditolak. Fitur CMS khusus Super Admin.' }, { status: 403 });
  }

  const db = getDb();
  const pages = db
    .prepare(
      `SELECT page_key, title_id, is_visible, updated_at
       FROM cms_pages
       WHERE page_key IN ('about-program','sedyo-makmur','sedyo-manunggal','banyurejo','research','contact')
       ORDER BY CASE page_key
         WHEN 'about-program' THEN 1
         WHEN 'sedyo-makmur' THEN 2
         WHEN 'sedyo-manunggal' THEN 3
         WHEN 'banyurejo' THEN 4
         WHEN 'research' THEN 5
         WHEN 'contact' THEN 6
         ELSE 99
       END`
    )
    .all();

  const settings = db
    .prepare(`SELECT setting_key, CASE WHEN is_sensitive=1 THEN '' ELSE setting_value END setting_value, is_sensitive FROM system_settings`)
    .all();

  return NextResponse.json({ pages, settings });
}

/**
 * PATCH /api/admin/cms
 * Super Admin only: toggles visibility (show/hide) for one of the 6 public page keys.
 * Editing page text/content via CMS is intentionally disabled (hardcode edit only).
 */
export async function PATCH(req: NextRequest) {
  const u = await requireRole(['super_admin']);
  if (!u) {
    return NextResponse.json({ error: 'Akses ditolak. Fitur CMS khusus Super Admin.' }, { status: 403 });
  }

  try {
    const d = visibilitySchema.parse(await req.json());
    const db = getDb();
    db.prepare(
      `UPDATE cms_pages
       SET is_visible = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP
       WHERE page_key = ?`
    ).run(d.isVisible ? 1 : 0, u.id, d.pageKey);

    audit(u.id, 'cms.visibility_toggled', 'cms_page', d.pageKey, { isVisible: d.isVisible });
    return NextResponse.json({ ok: true, pageKey: d.pageKey, isVisible: d.isVisible });
  } catch (e: any) {
    return NextResponse.json({ error: e?.issues?.[0]?.message || 'Gagal memperbarui visibilitas halaman.' }, { status: 400 });
  }
}

/**
 * POST /api/admin/cms
 * Explicitly disabled: CMS content editing must be performed via source code (hardcode edit).
 */
export async function POST() {
  return NextResponse.json(
    {
      error: 'Pengeditan isi konten melalui CMS dinonaktifkan. Gunakan PATCH untuk menampilkan/menyembunyikan halaman, atau ubah konten langsung pada kode sumber (hardcode edit).',
    },
    { status: 405 }
  );
}
