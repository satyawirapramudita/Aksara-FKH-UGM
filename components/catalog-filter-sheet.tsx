'use client';

import { useState } from 'react';
import { SlidersHorizontal, X, Search } from 'lucide-react';

type GroupOption = { slug: string; name_id: string };

type FilterValues = {
  q?: string;
  category?: string;
  group?: string;
  availability?: string;
  sex?: string;
  minAge?: string;
  maxAge?: string;
  minWeight?: string;
  maxWeight?: string;
};

/**
 * Mobile bottom-sheet filter pop-up for the Public Product Catalog.
 * Mirrors MP4_Modal in Figma: Kategori, Kelompok Mitra, Jenis Kelamin (Sapi),
 * Rentang Umur & Bobot, Ketersediaan, Reset Filter, and Terapkan Filter.
 */
export default function CatalogFilterSheet({
  locale,
  groups,
  values,
}: {
  locale: string;
  groups: GroupOption[];
  values: FilterValues;
}) {
  const [open, setOpen] = useState(false);

  const activeCount = [
    values.category,
    values.group,
    values.availability,
    values.sex,
    values.minAge,
    values.maxAge,
    values.minWeight,
    values.maxWeight,
  ].filter(Boolean).length;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-outline !min-h-[42px] !py-2 !px-3.5 text-sm lg:hidden"
      >
        <SlidersHorizontal size={16} />
        Filter
        {activeCount > 0 && (
          <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-[11px] font-extrabold rounded-full bg-forest-900 text-white">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Katalog Produk"
        >
          <div className="bg-white w-full max-w-lg rounded-t-3xl max-h-[88vh] overflow-y-auto p-5 space-y-5 shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-line mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-lg text-forest-900">Filter Katalog Produk</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup filter"
                className="p-2 rounded-xl border border-line text-slate-600"
              >
                <X size={16} />
              </button>
            </div>

            <form method="get" action={`/${locale}/products`} className="space-y-4">
              {values.q && <input type="hidden" name="q" value={values.q} />}

              <div className="field">
                <label className="label">Kategori Produk</label>
                <select className="input" name="category" defaultValue={values.category || ''}>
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
                <label className="label">Kelompok Ternak Mitra</label>
                <select className="input" name="group" defaultValue={values.group || ''}>
                  <option value="">Semua kelompok</option>
                  {groups.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name_id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="label">Jenis Kelamin (Khusus Ternak Sapi)</label>
                <select className="input" name="sex" defaultValue={values.sex || ''}>
                  <option value="">Semua (Jantan / Betina)</option>
                  <option value="Jantan">Jantan</option>
                  <option value="Betina">Betina</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="field">
                  <label className="label">Umur Min (bln)</label>
                  <input className="input" type="number" min={0} name="minAge" defaultValue={values.minAge || ''} placeholder="0" />
                </div>
                <div className="field">
                  <label className="label">Umur Maks (bln)</label>
                  <input className="input" type="number" min={0} name="maxAge" defaultValue={values.maxAge || ''} placeholder="60" />
                </div>
                <div className="field">
                  <label className="label">Bobot Min (kg)</label>
                  <input className="input" type="number" min={0} name="minWeight" defaultValue={values.minWeight || ''} placeholder="0" />
                </div>
                <div className="field">
                  <label className="label">Bobot Maks (kg)</label>
                  <input className="input" type="number" min={0} name="maxWeight" defaultValue={values.maxWeight || ''} placeholder="800" />
                </div>
              </div>

              <div className="field">
                <label className="label">Ketersediaan</label>
                <select className="input" name="availability" defaultValue={values.availability || ''}>
                  <option value="">Semua status</option>
                  <option value="available">Tersedia</option>
                  <option value="sold">Terjual</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <a href={`/${locale}/products`} className="btn btn-outline w-full text-center">
                  Reset Filter
                </a>
                <button type="submit" className="btn btn-primary w-full">
                  <Search size={15} /> Terapkan Filter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
