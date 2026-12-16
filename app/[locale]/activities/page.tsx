import Link from 'next/link';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import { getDb } from '@/lib/db';
import { CalendarDays, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

/**
 * Public Activities (Kegiatan) page — displays published Aksara Peduli field
 * documentation articles managed by Super Admin.
 */
export default async function Activities({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const activities = getDb()
    .prepare(
      `SELECT a.*, g.name_id AS group_name_id
       FROM activities a
       LEFT JOIN partner_groups g ON g.id = a.partner_group_id
       WHERE a.is_published = 1
       ORDER BY COALESCE(a.event_date, a.created_at) DESC, a.created_at DESC`
    )
    .all() as any[];

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <section className="page-band">
          <div className="container">
            <div className="eyebrow">DOKUMENTASI KEGIATAN AKSARA</div>
            <h1 className="h1 text-forest-900 mt-3">Kegiatan Lapangan &amp; Pendampingan FKH UGM.</h1>
            <p className="text-muted mt-4 max-w-2xl">
              Dokumentasi pelatihan, pengobatan masal, dan hilirisasi inovasi veteriner bersama kelompok ternak mitra di
              Kalurahan Banyurejo.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">
            {activities.length ? (
              <div className="grid md:grid-cols-2 gap-6">
                {activities.map((a) => (
                  <article className="card card-hover overflow-hidden flex flex-col" key={a.id}>
                    {a.image_url && (
                      <Link href={`/id/activities/${a.slug}`} className="block">
                        <img
                          src={a.image_url}
                          alt={a.title_id}
                          className="w-full aspect-[16/10] object-cover border-b border-line"
                        />
                      </Link>
                    )}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col">
                      <Link href={`/id/activities/${a.slug}`}>
                        <h2 className="h3 text-forest-900 leading-snug">{a.title_id}</h2>
                      </Link>
                      <p className="text-sm text-muted mt-2.5 flex-1 line-clamp-3">{a.summary_id}</p>
                      <div className="mt-5 pt-4 border-t border-line flex items-center justify-between gap-2">
                        <span className="text-xs text-muted">{a.group_name_id || 'Aksara Peduli FKH UGM'}</span>
                        <Link
                          href={`/id/activities/${a.slug}`}
                          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-forest-700 hover:underline"
                        >
                          Baca Dokumentasi <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty">
                <CalendarDays size={32} className="mx-auto mb-3" />
                <div className="font-extrabold">Dokumentasi sedang disiapkan</div>
                <p className="text-sm mt-2">Artikel akan tampil setelah dipublikasikan oleh Super Admin program.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
