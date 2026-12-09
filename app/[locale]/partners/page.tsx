import Link from 'next/link';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import { getDb } from '@/lib/db';
import { ArrowRight, MapPin } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function Partners({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === 'en';
  const groups = getDb().prepare(`
    SELECT * FROM partner_groups WHERE is_public = 1
    ORDER BY CASE kind WHEN 'farmer_group' THEN 0 ELSE 1 END
  `).all() as any[];
  const pics: Record<string, string> = {
    'sedyo-makmur': 'https://lh3.googleusercontent.com/aida/ALJJyrCybwkpPD-L7muCaLbnq6aZURh_CrQoFRkTpomW8NxdsOEn3JKKBzy_4v8gh25ZeJ9B54VvNtBt5W1w69OOCp1m-_ULu9XOh31ZInhIDI_Bg9BWM_BtVylGsubEb8w',
    'sedyo-manunggal': 'https://lh3.googleusercontent.com/aida/ALJJyrDT-EydbHKIdXX1AbKmt5kMM0pPganZvR4k9jM-XMXg-lUmXcKnvcG-iFcWjFEpXgNXaWPOnsW80ELb1e8FET0849oCVfJruUIxU8u1qiX84bVQ2vDi9cAgK_xOoec',
  };

  return <>
    <SiteHeader locale={locale} />
    <main>
      <section className="page-band">
        <div className="container">
          <div className="eyebrow">OUR PARTNERS</div>
          <h1 className="h1 text-forest-900 mt-2">{en ? 'Livestock groups and institutional partners.' : 'Kelompok ternak dan mitra kelembagaan.'}</h1>
          <p className="text-muted mt-4 max-w-2xl">{en ? 'Meet the groups participating in the Aksara Peduli initiative in Banyurejo.' : 'Kenali kelompok peternak yang menjadi mitra dalam program Aksara Peduli di Kalurahan Banyurejo.'}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-7">
            {groups.map((g) => <article className="card" key={g.id}>
              <img src={pics[g.slug] || 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80'} alt={g.name_id} className="w-full aspect-[16/9] object-cover" />
              <div className="p-7">
                <div className="pill pill-green">{g.kind === 'institution' ? (en ? 'Government Partner' : 'Mitra Pemerintah') : (en ? 'Livestock Group' : 'Kelompok Ternak')}</div>
                <h2 className="h3 text-forest-900 mt-3">{en ? g.name_en : g.name_id}</h2>
                <div className="flex items-center gap-2 text-xs text-muted mt-3"><MapPin size={14} />{g.location}</div>
                <p className="text-sm text-muted mt-4">{en ? g.description_en : g.description_id}</p>
                <div className="flex flex-wrap gap-5 text-xs text-muted mt-5">
                  <span>{g.member_count ? `${g.member_count} ${en ? 'members (proposal data)' : 'anggota (data proposal)'}` : (en ? 'Institutional partner' : 'Mitra kelembagaan')}</span>
                  {g.active_since && <span>{en ? 'Active since' : 'Aktif sejak'} {g.active_since}</span>}
                </div>
                <Link href={`/${locale}/partners/${g.slug}`} className="inline-flex items-center gap-2 mt-6 font-extrabold text-forest-700">{en ? 'View profile' : 'Lihat profil'} <ArrowRight size={16} /></Link>
              </div>
            </article>)}
          </div>
          <div className="notice mt-9">{en ? 'Member counts and active years come from the proposal and must be confirmed by each partner before being treated as current public information.' : 'Data anggota dan tahun aktif berasal dari proposal program dan harus dikonfirmasi oleh masing-masing mitra sebelum dijadikan informasi publik terkini.'}</div>
        </div>
      </section>
    </main>
    <SiteFooter locale={locale} />
  </>;
}
