import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BadgeCheck, Microscope, Users, Target, Handshake, Camera } from 'lucide-react';
import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import { getDb } from '@/lib/db';
import { areAllCmsPagesHidden } from '@/lib/queries';

export const dynamic = 'force-dynamic';

const hero = '/images/aksara/hero-aksara.jpg';

/**
 * Public Home Page — Aksara Peduli FKH UGM
 * Showcases Aksara's four core pillars: Tujuan, Tim, Riset, and Kolaborasi,
 * with direct entry points to Kolaborator, Kegiatan, and Produk.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === 'en';
  const db = getDb();

  if (areAllCmsPagesHidden()) {
    return (
      <>
        <SiteHeader locale={locale} />
        <main>
          <section className="bg-forest-900 text-white py-20">
            <div className="container max-w-3xl space-y-5">
              <span className="pill bg-harvest text-forest-900">BANYUREJO LIVESTOCK HUB</span>
              <h1 className="display">Selamat Datang di Pusat Informasi Peternakan Banyurejo.</h1>
              <p className="text-white/85 text-lg">
                Kolaborasi Aksara Peduli FKH UGM bersama Kelompok Ternak Sedyo Makmur (Nglengsi Wetan) &amp; Sedyo
                Manunggal (Nglengsi Kulon). Jelajahi katalog produk dan dokumentasi kegiatan kami.
              </p>
              <div className="pt-2">
                <Link href={`/${locale}/products`} className="btn btn-yellow">
                  Jelajahi Katalog Produk <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </section>
          <section className="section">
            <div className="container">
              <div className="eyebrow mb-4">AKSES CEPAT</div>
              <div className="grid md:grid-cols-3 gap-5">
                {[
                  {
                    title: 'Katalog Produk & Ternak',
                    desc: 'Lihat pakan complete feed, inovasi FKH UGM, serta pedet, pejantan, dan indukan siap jual.',
                    href: `/${locale}/products`,
                    cta: 'Buka Produk',
                  },
                  {
                    title: 'Kolaborator Mitra',
                    desc: 'Kenali Kelompok Ternak Sedyo Makmur (Nglengsi Wetan) & Sedyo Manunggal (Nglengsi Kulon).',
                    href: `/${locale}/partners`,
                    cta: 'Lihat Kolaborator',
                  },
                  {
                    title: 'Dokumentasi Kegiatan',
                    desc: 'Ikuti perkembangan pelatihan, pengobatan masal, dan pendampingan lapangan FKH UGM.',
                    href: `/${locale}/activities`,
                    cta: 'Lihat Kegiatan',
                  },
                ].map((c) => (
                  <Link key={c.title} href={c.href} className="card card-hover p-6 flex flex-col justify-between">
                    <div>
                      <h2 className="h3 text-forest-900">{c.title}</h2>
                      <p className="text-sm text-muted mt-2">{c.desc}</p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 font-extrabold text-sm text-forest-700">
                      {c.cta} <ArrowRight size={15} />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </main>
        <SiteFooter locale={locale} />
      </>
    );
  }
  const teamMembers = db
    .prepare(`SELECT id, full_name, role_id, discipline FROM team_members WHERE publication_consent=1 ORDER BY sort_order LIMIT 4`)
    .all() as { id: string; full_name: string; role_id: string; discipline: string }[];

  const productShortcuts = [
    {
      title: 'Pakan (Complete Feed)',
      desc: 'Pakan komplit ruminansia 50 kg dengan komposisi nutrisi seimbang.',
      href: `/${locale}/products?category=complete-feed`,
      tag: 'Pakan (Complete Feed)',
      img: '/images/aksara/complete-feed.jpg',
      cta: 'Beli di Shopee / Tokopedia',
    },
    {
      title: 'Inseminator (Deteksi Estrus & IB)',
      desc: 'Paten Sederhana IDS000008279 — kamera deteksi estrus & inseminasi buatan.',
      href: `/${locale}/products?category=alat-deteksi-estrus-ib`,
      tag: 'Inseminator',
      img: '/images/aksara/inseminator.jpg',
      cta: 'Lihat Detail Inovasi',
    },
    {
      title: 'Tali Medis (Penanganan Distokia)',
      desc: 'Paten Indonesia IDP000089008 B — alat bantu penanganan distokia sesuai SOP.',
      href: `/${locale}/products?category=tali-medis`,
      tag: 'Tali Medis',
      img: '/images/aksara/tali-medis.jpg',
      cta: 'Lihat Detail Paten',
    },
    {
      title: 'Pedet, Pejantan & Indukan Sapi',
      desc: 'Ternak sapi sehat langsung dari Sedyo Makmur & Sedyo Manunggal.',
      href: `/${locale}/products?category=pedet-sapi`,
      tag: 'Ternak Sapi',
      img: '/images/aksara/pedet-sapi.jpg',
      cta: 'Hubungi via WhatsApp',
    },
  ];

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        {/* 1. HERO — AKSARA PEDULI */}
        <section className="relative overflow-hidden bg-forest-900 text-white">
          <div className="relative min-h-[560px] flex items-center">
            <img className="hero-image" src={hero} alt="Aksara Peduli FKH UGM di Kalurahan Banyurejo" />
            <div className="hero-overlay" />
            <div className="container relative z-10 py-20 grid lg:grid-cols-12 gap-10 items-end">
              <div className="lg:col-span-8">
                <span className="pill bg-harvest text-forest-900 mb-6">
                  AKSARA PEDULI • FKH UGM • BANYUREJO, SLEMAN
                </span>
                <h1 className="display max-w-4xl">
                  {en
                    ? 'Aksara Peduli: Veterinary Research & Community Collaboration.'
                    : 'Aksara Peduli: Kolaborasi Riset Veteriner untuk Kemandirian Peternak Banyurejo.'}
                </h1>
                <p className="text-white/85 text-lg max-w-2xl mt-6">
                  {en
                    ? 'Uniting FKH UGM faculty, students, and local livestock groups (Sedyo Makmur & Sedyo Manunggal) through applied research, field mentoring, and digital product visibility.'
                    : 'Menyatukan tim dosen dan mahasiswa FKH UGM bersama Kelompok Ternak Sedyo Makmur & Sedyo Manunggal melalui riset terapan, pendampingan lapangan, dan etalase produk digital.'}
                </p>
                <div className="flex flex-wrap gap-3 mt-8">
                  <Link href={`/${locale}/products`} className="btn btn-yellow">
                    {en ? 'Explore Products' : 'Lihat Produk'} <ArrowRight size={17} />
                  </Link>
                  <Link href={`/${locale}/partners`} className="btn bg-white text-forest-900">
                    {en ? 'Meet Collaborators' : 'Kenali Kolaborator'}
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-4 lg:justify-self-end">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 max-w-sm">
                  <div className="flex items-center gap-3">
                    <div className="icon-tile">
                      <Microscope />
                    </div>
                    <div>
                      <div className="font-extrabold">Aksara Peduli • FKH UGM</div>
                      <div className="text-xs text-white/70">
                        {en ? 'Team • Purpose • Research • Collaboration' : 'Tim • Tujuan • Riset • Kolaborasi'}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-white/80 mt-4">
                    {en
                      ? 'Built for public transparency, research dissemination, and direct market access for local farmers.'
                      : 'Dirancang untuk transparansi informasi publik, diseminasi riset, dan akses pasar langsung bagi peternak.'}
                  </p>
                  <Link
                    href={`/${locale}/activities`}
                    className="inline-flex items-center gap-2 text-sm font-extrabold text-harvest mt-4"
                  >
                    Lihat dokumentasi kegiatan <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* IMPACT STRIP KUNING EMAS (3 PILAR UTAMA — SESUAI FIGMA) */}
        <section className="bg-harvest py-5 sm:py-6 border-b border-line">
          <div className="container grid sm:grid-cols-3 gap-3 sm:gap-5">
            {[
              {
                icon: <Microscope size={19} />,
                title: 'Teknologi Reproduksi',
                desc: 'Hilirisasi riset FKH UGM untuk efisiensi sapi rakyat',
              },
              {
                icon: <Users size={19} />,
                title: 'Pemberdayaan Kelompok',
                desc: 'Pelatihan, pengobatan masal, dan kaderisasi peternak',
              },
              {
                icon: <Handshake size={19} />,
                title: 'Penguatan Usaha',
                desc: 'Manajemen kelompok dan pemasaran digital produk',
              },
            ].map((p) => (
              <div
                key={p.title}
                className="bg-white/95 rounded-2xl px-4 py-3.5 flex items-center gap-3.5 shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-forest-900 text-harvest grid place-items-center shrink-0">
                  {p.icon}
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-sm text-forest-900 leading-tight">{p.title}</div>
                  <div className="text-xs text-muted mt-0.5 leading-snug">{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. TUJUAN AKSARA & KONTRIBUSI SDGs */}
        <section className="section">
          <div className="container space-y-10">
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6">
                <div className="eyebrow">KONTEKS &amp; TUJUAN PROGRAM</div>
                <h2 className="h2 text-forest-900 mt-3">
                  Menjembatani riset kampus dengan keberlanjutan peternakan rakyat.
                </h2>
                <p className="text-sm text-muted mt-4">
                  Program Aksara Peduli FKH UGM hadir di Kalurahan Banyurejo untuk mendampingi kesehatan ternak,
                  menerapkan teknologi tepat guna, serta memperkuat kapasitas pemasaran kelompok peternak. Website ini
                  berfokus pada informasi publik dan pemasaran produk; bukan pengganti rekam medis klinis dokter hewan.
                </p>
              </div>

              {/* KARTU SDGs (17-Color SDG Wheel + SDG 2 & SDG 8) */}
              <div className="lg:col-span-6 card p-5 sm:p-6 bg-ivory/70 border border-line space-y-4">
                <div className="flex items-center gap-3">
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 36 36"
                    aria-label="Logo Tujuan Pembangunan Berkelanjutan (SDGs)"
                    className="shrink-0"
                  >
                    {[
                      '#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21',
                      '#26BDE2', '#FCC30B', '#A21942', '#FD6925', '#DD1367',
                      '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9', '#56C02B',
                      '#00689D', '#19486A',
                    ].map((color, idx) => {
                      const a1 = (idx * 360) / 17 - 90;
                      const a2 = ((idx + 1) * 360) / 17 - 90;
                      const r1 = 16;
                      const r2 = 9;
                      const rad = (deg: number) => (deg * Math.PI) / 180;
                      const x1 = 18 + r1 * Math.cos(rad(a1));
                      const y1 = 18 + r1 * Math.sin(rad(a1));
                      const x2 = 18 + r1 * Math.cos(rad(a2));
                      const y2 = 18 + r1 * Math.sin(rad(a2));
                      const x3 = 18 + r2 * Math.cos(rad(a2));
                      const y3 = 18 + r2 * Math.sin(rad(a2));
                      const x4 = 18 + r2 * Math.cos(rad(a1));
                      const y4 = 18 + r2 * Math.sin(rad(a1));
                      return (
                        <path
                          key={color}
                          d={`M ${x1} ${y1} A ${r1} ${r1} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${r2} ${r2} 0 0 0 ${x4} ${y4} Z`}
                          fill={color}
                        />
                      );
                    })}
                    <circle cx="18" cy="18" r="7.5" fill="#FFFFFF" />
                  </svg>
                  <div>
                    <div className="font-extrabold text-sm text-forest-900">
                      Tujuan Pembangunan Berkelanjutan (SDGs)
                    </div>
                    <div className="text-[11px] text-muted">
                      Kontribusi riset &amp; pemberdayaan peternak rakyat FKH UGM
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white border border-line p-4 flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-lg shrink-0 grid place-items-center text-white font-extrabold text-sm leading-none"
                      style={{ backgroundColor: '#DDA63A' }}
                    >
                      <span>2</span>
                    </div>
                    <div>
                      <div className="font-extrabold text-xs text-forest-900">SDG 2 — Tanpa Kelaparan</div>
                      <p className="text-[11px] text-muted mt-1 leading-relaxed">
                        Ketahanan pangan dan peningkatan produktivitas produsen pangan skala kecil.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white border border-line p-4 flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-lg shrink-0 grid place-items-center text-white font-extrabold text-sm leading-none"
                      style={{ backgroundColor: '#A21942' }}
                    >
                      <span>8</span>
                    </div>
                    <div>
                      <div className="font-extrabold text-xs text-forest-900">SDG 8 — Pekerjaan Layak</div>
                      <p className="text-[11px] text-muted mt-1 leading-relaxed">
                        Pekerjaan layak, kegiatan produktif, dan penguatan kapasitas usaha kelompok ternak.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-5">
              {[
                {
                  icon: <Target size={22} />,
                  title: 'Produktivitas Ternak',
                  desc: 'Meningkatkan efisiensi pembibitan, kesehatan pedet, dan manajemen pakan ruminansia.',
                },
                {
                  icon: <Microscope size={22} />,
                  title: 'Inovasi Tepat Guna',
                  desc: 'Menghadirkan teknologi paten FKH UGM (Inseminator & Tali Medis) yang relevan di lapangan.',
                },
                {
                  icon: <BadgeCheck size={22} />,
                  title: 'Akses Pasar Langsung',
                  desc: 'Menghubungkan calon pembeli langsung ke peternak melalui katalog transparan.',
                },
              ].map((item) => (
                <div key={item.title} className="surface p-5">
                  <div className="icon-tile mb-4">{item.icon}</div>
                  <h3 className="font-extrabold text-forest-900">{item.title}</h3>
                  <p className="text-sm text-muted mt-2">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. KOLABORATOR MITRA (SEDYO MAKMUR & SEDYO MANUNGGAL) */}
        <section className="section section-soft">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-5 mb-9">
              <div>
                <div className="eyebrow">KOLABORATOR MITRA</div>
                <h2 className="h2 text-forest-900 mt-2">
                  Bersama Kelompok Ternak Sedyo Makmur &amp; Sedyo Manunggal.
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={`/${locale}/partners`} className="btn btn-outline">
                  <Handshake size={16} /> Halaman Kolaborator
                </Link>
                <Link href={`/${locale}/activities`} className="btn btn-outline">
                  <Camera size={16} /> Dokumentasi Kegiatan
                </Link>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-7">
              {[
                {
                  name: 'Kelompok Ternak Sedyo Makmur',
                  slug: 'sedyo-makmur',
                  tag: 'Padukuhan Nglengsi Wetan',
                  img: '/images/aksara/sedyo-makmur.jpg',
                  desc: 'Mitra kelompok ternak di Padukuhan Nglengsi Wetan, Banyurejo yang berfokus pada pemeliharaan, pembibitan sapi, dan produksi pedet.',
                },
                {
                  name: 'Kelompok Ternak Sedyo Manunggal',
                  slug: 'sedyo-manunggal',
                  tag: 'Padukuhan Nglengsi Kulon',
                  img: '/images/aksara/sedyo-manunggal.jpg',
                  desc: 'Mitra kelompok ternak di Padukuhan Nglengsi Kulon, Banyurejo yang berfokus pada pemeliharaan, pakan, dan penggemukan sapi potong.',
                },
              ].map((g) => (
                <article className="card grid sm:grid-cols-2 overflow-hidden" key={g.slug}>
                  <img
                    src={g.img}
                    alt={`Kolaborator ${g.name}`}
                    className="w-full h-full min-h-[240px] object-cover"
                  />
                  <div className="p-6 flex flex-col justify-center">
                    <span className="pill pill-green self-start">{g.tag}</span>
                    <h3 className="h3 text-forest-900 mt-3">{g.name}</h3>
                    <p className="text-sm text-muted mt-2">{g.desc}</p>
                    <Link
                      href={`/${locale}/partners/${g.slug}`}
                      className="mt-4 font-extrabold text-forest-700 inline-flex items-center gap-2"
                    >
                      Lihat profil kolaborator <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. PRODUK UNGGULAN (4 KATEGORI — SWIPE CAROUSEL DI MOBILE, 4-COL DI DESKTOP) */}
        <section className="section">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
              <div>
                <div className="eyebrow">PRODUK UNGGULAN • BANYUREJO LIVESTOCK HUB</div>
                <h2 className="h2 text-forest-900 mt-2">Pakan, Inseminator, Tali Medis &amp; Ternak Sapi.</h2>
              </div>
              <Link href={`/${locale}/products`} className="btn btn-primary">
                Lihat Semua Produk <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
              {productShortcuts.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="card card-hover overflow-hidden flex flex-col justify-between shrink-0 w-[272px] snap-start sm:w-auto"
                >
                  <div>
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full aspect-[16/10] object-cover border-b border-line"
                    />
                    <div className="p-4 sm:p-5">
                      <span className="pill pill-green">{item.tag}</span>
                      <h3 className="font-extrabold text-forest-900 text-base mt-2.5 leading-snug">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-muted mt-1.5 line-clamp-2">{item.desc}</p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5 inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-forest-700">
                    {item.cta} <ArrowRight size={14} />
                  </div>
                </Link>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-muted mt-2 sm:hidden">
              <div className="flex items-center gap-1.5">
                <span className="w-5 h-1.5 rounded-full bg-forest-900" />
                <span className="w-1.5 h-1.5 rounded-full bg-line" />
                <span className="w-1.5 h-1.5 rounded-full bg-line" />
                <span className="w-1.5 h-1.5 rounded-full bg-line" />
              </div>
              <span>Geser ke kiri/kanan (4 produk) ↔</span>
            </div>
          </div>
        </section>

        {/* 5. RISET & INOVASI */}
        <section className="section section-soft">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-5 mb-10">
              <div className="max-w-2xl">
                <div className="eyebrow">RISET AKSARA &amp; FKH UGM</div>
                <h2 className="h2 text-forest-900 mt-2">
                  Teknologi veteriner tepat guna berbasis hasil penelitian.
                </h2>
                <p className="text-muted mt-3">
                  Inovasi ditampilkan sebagai informasi hasil penelitian. Ketersediaan komersial hanya diaktifkan setelah
                  persetujuan resmi.
                </p>
              </div>
              <Link href={`/${locale}/research`} className="btn btn-outline">
                Detail riset &amp; paten <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="grid md:grid-cols-2 gap-7">
              {[
                {
                  title: 'Tali Medis Penanganan Distokia',
                  patent: 'Paten Indonesia IDP000089008 B',
                  img: '/images/aksara/tali-medis.jpg',
                  desc: 'Alat bantu penanganan kasus distokia pada ruminansia hasil riset Fakultas Kedokteran Hewan UGM.',
                },
                {
                  title: 'Inseminator — Alat Bantu Deteksi Estrus & IB',
                  patent: 'Paten Sederhana IDS000008279',
                  img: '/images/aksara/inseminator.jpg',
                  desc: 'Perangkat bantu visualisasi organ reproduksi untuk mendukung deteksi estrus dan pelaksanaan inseminasi buatan.',
                },
              ].map((i) => (
                <div className="card grid sm:grid-cols-5 overflow-hidden" key={i.title}>
                  <img src={i.img} alt={i.title} className="sm:col-span-2 w-full h-full min-h-[230px] object-cover" />
                  <div className="sm:col-span-3 p-7 flex flex-col justify-center">
                    <span className="pill pill-yellow self-start">Hasil Penelitian</span>
                    <h3 className="h3 text-forest-900 mt-3">{i.title}</h3>
                    <p className="text-xs font-bold text-forest-700 mt-2">{i.patent}</p>
                    <p className="text-sm text-muted mt-3">{i.desc}</p>
                    <Link
                      href={`/${locale}/research`}
                      className="font-extrabold text-forest-700 mt-5 inline-flex items-center gap-2"
                    >
                      Lihat profil riset <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. TIM AKSARA */}
        <section className="section">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-5 mb-9">
              <div>
                <div className="eyebrow">TIM AKSARA</div>
                <h2 className="h2 text-forest-900 mt-2">
                  Kolaborasi dosen pembimbing &amp; mahasiswa multidisiplin FKH UGM.
                </h2>
              </div>
              <Link href={`/${locale}/team`} className="btn btn-outline">
                Lihat seluruh tim <ArrowUpRight size={16} />
              </Link>
            </div>
            {teamMembers.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {teamMembers.map((m) => (
                  <div key={m.id} className="card p-5">
                    <span className="pill pill-green">{m.discipline}</span>
                    <div className="font-extrabold text-forest-900 mt-3">{m.full_name}</div>
                    <div className="text-xs text-muted mt-1">{m.role_id}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  {
                    role: 'Dosen Pembimbing FKH UGM',
                    desc: 'Mendampingi aspek kesehatan reproduksi, keamanan klinis, dan validasi ilmiah.',
                  },
                  {
                    role: 'Tim Mahasiswa Pendamping Lapangan',
                    desc: 'Memfasilitasi pelatihan peternak, formulasi pakan, dan pencatatan rutin ternak.',
                  },
                  {
                    role: 'Tim Teknologi & Pemasaran Digital',
                    desc: 'Mengembangkan etalase digital untuk menghubungkan peternak langsung ke pembeli.',
                  },
                ].map((g) => (
                  <div key={g.role} className="card p-6">
                    <div className="icon-tile mb-4">
                      <Users size={20} />
                    </div>
                    <h3 className="font-extrabold text-forest-900">{g.role}</h3>
                    <p className="text-sm text-muted mt-2">{g.desc}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
