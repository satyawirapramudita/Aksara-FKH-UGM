import SiteHeader from '@/components/site-header';
import SiteFooter from '@/components/site-footer';
import ProductCard from '@/components/product-card';
import CatalogFilterSheet from '@/components/catalog-filter-sheet';
import { publicProducts } from '@/lib/queries';
import { getDb } from '@/lib/db';
import { isSellerLivestockCategory } from '@/lib/utils';
import { Search, SlidersHorizontal, PackageSearch } from 'lucide-react';

export const dynamic = 'force-dynamic';

/**
 * Public Product Catalog page (Bahasa Indonesia).
 * - Mobile: Compact 2-column grid + interactive bottom-sheet Filter Pop-up.
 * - Desktop: Sticky left filter sidebar + 2-3 column grid.
 * - When "Semua kategori" is active: Non-Sapi products (Pakan, Inseminator, Tali Medis)
 *   are placed on top, separated by a visual page-break from Live Cattle (Pedet, Pejantan, Indukan) below.
 */
export default async function Catalog({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    category?: string;
    group?: string;
    availability?: string;
    sex?: string;
    minAge?: string;
    maxAge?: string;
    minWeight?: string;
    maxWeight?: string;
  }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;

  const products = publicProducts({
    q: sp.q,
    category: sp.category,
    group: sp.group,
    availability: sp.availability,
    sex: sp.sex,
    minAge: sp.minAge ? Number(sp.minAge) : undefined,
    maxAge: sp.maxAge ? Number(sp.maxAge) : undefined,
    minWeight: sp.minWeight ? Number(sp.minWeight) : undefined,
    maxWeight: sp.maxWeight ? Number(sp.maxWeight) : undefined,
    locale: 'id',
  });

  const groups = getDb()
    .prepare(`SELECT slug, name_id FROM partner_groups WHERE kind='farmer_group'`)
    .all() as Array<{ slug: string; name_id: string }>;

  const isAllCategories = !sp.category;
  const nonCattleProducts = isAllCategories ? products.filter((p) => !isSellerLivestockCategory(p.category)) : [];
  const cattleProducts = isAllCategories ? products.filter((p) => isSellerLivestockCategory(p.category)) : [];

  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <section className="page-band">
          <div className="container">
            <div className="eyebrow">KATALOG PRODUK • BANYUREJO LIVESTOCK HUB</div>
            <h1 className="h1 text-forest-900 mt-2">Pakan, Inseminator, Tali Medis &amp; Ternak Sapi.</h1>
            <p className="text-muted max-w-2xl mt-4">
              Jelajahi pakan lengkap (Complete Feed), profil inovasi penelitian FKH UGM, serta ternak sapi hidup (Pedet,
              Pejantan, Indukan) langsung dari peternak Banyurejo.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container grid lg:grid-cols-[260px_1fr] gap-8">
            {/* DESKTOP SIDEBAR FILTER */}
            <form className="sidebar space-y-4 hidden lg:block" method="get">
              <div className="flex items-center gap-2 font-extrabold text-forest-900">
                <SlidersHorizontal size={18} /> Filter Katalog
              </div>
              <div className="field">
                <label className="label">Kata kunci</label>
                <input className="input" name="q" defaultValue={sp.q} placeholder="Cari ternak, pakan, alat..." />
              </div>
              <div className="field">
                <label className="label">Kategori</label>
                <select className="input" name="category" defaultValue={sp.category || ''}>
                  <option value="">Semua kategori</option>
                  <option value="complete-feed">Pakan (Complete Feed)</option>
                  <option value="alat-deteksi-estrus-ib">Inseminator (Deteksi Estrus &amp; IB)</option>
                  <option value="tali-medis">Tali Medis</option>
                  <option value="pedet-sapi">Pedet</option>
                  <option value="pejantan-sapi">Pejantan</option>
                  <option value="indukan-sapi">Indukan</option>
                </select>
              </div>
              <div className="field">
                <label className="label">Kelompok Mitra</label>
                <select className="input" name="group" defaultValue={sp.group || ''}>
                  <option value="">Semua kelompok</option>
                  {groups.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name_id}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label">Jenis Kelamin (Sapi)</label>
                <select className="input" name="sex" defaultValue={sp.sex || ''}>
                  <option value="">Semua (Jantan / Betina)</option>
                  <option value="Jantan">Jantan</option>
                  <option value="Betina">Betina</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="field">
                  <label className="label">Umur Min</label>
                  <input className="input" type="number" min={0} name="minAge" defaultValue={sp.minAge || ''} placeholder="bln" />
                </div>
                <div className="field">
                  <label className="label">Umur Maks</label>
                  <input className="input" type="number" min={0} name="maxAge" defaultValue={sp.maxAge || ''} placeholder="bln" />
                </div>
                <div className="field">
                  <label className="label">Bobot Min</label>
                  <input className="input" type="number" min={0} name="minWeight" defaultValue={sp.minWeight || ''} placeholder="kg" />
                </div>
                <div className="field">
                  <label className="label">Bobot Maks</label>
                  <input className="input" type="number" min={0} name="maxWeight" defaultValue={sp.maxWeight || ''} placeholder="kg" />
                </div>
              </div>
              <div className="field">
                <label className="label">Ketersediaan</label>
                <select className="input" name="availability" defaultValue={sp.availability || ''}>
                  <option value="">Semua status</option>
                  <option value="available">Tersedia</option>
                  <option value="sold">Terjual</option>
                </select>
              </div>
              <button className="btn btn-primary w-full" type="submit">
                <Search size={16} /> Terapkan Filter
              </button>
              <a href={`/${locale}/products`} className="btn btn-outline w-full">
                Reset Filter
              </a>
            </form>

            <div>
              {/* MOBILE SEARCH + FILTER POP-UP TRIGGER */}
              <div className="flex items-center gap-2 mb-4 lg:hidden">
                <form method="get" action={`/${locale}/products`} className="relative flex-1">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    className="input !pl-9 !min-h-[42px] w-full text-sm"
                    name="q"
                    defaultValue={sp.q}
                    placeholder="Cari ternak, pakan, alat..."
                  />
                </form>
                <CatalogFilterSheet locale={locale} groups={groups} values={sp} />
              </div>

              {/* 1-CLICK CATEGORY PILL TABS (MATCHES FIGMA MP4 & DESKTOP PRODUK) */}
              <div className="flex flex-wrap items-center gap-2 mb-5">
                {[
                  ['', 'Semua'],
                  ['complete-feed', 'Pakan'],
                  ['alat-deteksi-estrus-ib', 'Inseminator'],
                  ['tali-medis', 'Tali Medis'],
                  ['pedet-sapi', 'Pedet'],
                  ['pejantan-sapi', 'Pejantan'],
                  ['indukan-sapi', 'Indukan'],
                ].map(([slug, label]) => {
                  const active = (sp.category || '') === slug;
                  const href = slug ? `/${locale}/products?category=${slug}` : `/${locale}/products`;
                  return (
                    <a
                      key={label}
                      href={href}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                        active
                          ? 'bg-forest-900 text-white border-forest-900'
                          : 'bg-white text-forest-900 border-line hover:bg-ivory'
                      }`}
                    >
                      {label}
                    </a>
                  );
                })}
              </div>

              <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                <div>
                  <div className="font-extrabold text-forest-900">{products.length} produk ditemukan</div>
                  <p className="text-xs text-muted mt-0.5">
                    Menampilkan produk publik; data bertanda DEMO bukan stok aktual.
                  </p>
                </div>
                <div className="text-xs text-muted">Urutan: Unggulan &amp; terbaru</div>
              </div>

              {!products.length ? (
                <div className="empty">
                  <PackageSearch size={32} className="mx-auto mb-3" />
                  <div className="font-extrabold">Produk tidak ditemukan</div>
                  <p className="text-sm mt-2">Coba ubah kata kunci atau reset filter pencarian Anda.</p>
                </div>
              ) : isAllCategories ? (
                <div className="space-y-8">
                  {/* SECTION 1: NON-CATTLE PRODUCTS (TOP) */}
                  {nonCattleProducts.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div>
                          <div className="eyebrow">PAKAN &amp; INOVASI (NON-SAPI)</div>
                          <h2 className="h3 text-forest-900 mt-1">Pakan, Inseminator &amp; Tali Medis</h2>
                        </div>
                        <span className="pill pill-green">{nonCattleProducts.length} produk</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                        {nonCattleProducts.map((p) => (
                          <ProductCard key={p.id} p={p} locale={locale} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* VISUAL PAGE-BREAK BETWEEN NON-CATTLE AND CATTLE */}
                  {nonCattleProducts.length > 0 && cattleProducts.length > 0 && (
                    <div className="relative py-2 flex items-center gap-4" role="separator">
                      <div className="h-px flex-1 bg-line" />
                      <span className="text-[11px] font-extrabold tracking-widest uppercase text-forest-900 px-3 py-1 rounded-full bg-harvest">
                        Produk Ternak Sapi Hidup
                      </span>
                      <div className="h-px flex-1 bg-line" />
                    </div>
                  )}

                  {/* SECTION 2: LIVE CATTLE PRODUCTS (BOTTOM) */}
                  {cattleProducts.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div>
                          <div className="eyebrow">TERNAK SAPI HIDUP</div>
                          <h2 className="h3 text-forest-900 mt-1">Pedet, Pejantan &amp; Indukan</h2>
                        </div>
                        <span className="pill pill-green">{cattleProducts.length} ternak</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                        {cattleProducts.map((p) => (
                          <ProductCard key={p.id} p={p} locale={locale} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {products.map((p) => (
                    <ProductCard key={p.id} p={p} locale={locale} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
