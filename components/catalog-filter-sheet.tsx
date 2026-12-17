'use client';

import { FormEvent, TouchEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { triggerNavigationSkeleton } from '@/components/ui/navigation-progress';

type GroupOption = { slug: string; name_id: string };
type CategoryOption = { slug: string; label: string; shortLabel: string };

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
 * - Slides smoothly from the bottom up on open and slides down on close.
 * - Supports swipe-down drag on the top handle bar & backdrop tap to dismiss.
 * - Uses client-side router.push + instant skeleton handoff for snappy transitions.
 */
export default function CatalogFilterSheet({
  locale,
  groups,
  categoryOptions,
  values,
}: {
  locale: string;
  groups: GroupOption[];
  categoryOptions: CategoryOption[];
  values: FilterValues;
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [dragY, setDragY] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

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

  function openSheet() {
    setMounted(true);
    setDragY(0);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  }

  function closeSheet() {
    setVisible(false);
    setDragY(0);
    setTimeout(() => setMounted(false), 260);
  }

  useEffect(() => {
    if (!mounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mounted]);

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  }

  function handleTouchMove(e: TouchEvent<HTMLDivElement>) {
    if (touchStartYRef.current === null) return;
    const delta = (e.touches[0]?.clientY ?? 0) - touchStartYRef.current;
    if (delta > 0) setDragY(delta);
  }

  function handleTouchEnd() {
    if (dragY > 90) {
      closeSheet();
    } else {
      setDragY(0);
    }
    touchStartYRef.current = null;
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) {
      const str = String(v).trim();
      if (str) params.set(k, str);
    }
    const qs = params.toString();
    const target = qs ? `/${locale}/products?${qs}` : `/${locale}/products`;
    setMounted(false);
    setVisible(false);
    triggerNavigationSkeleton(target);
    router.push(target);
  }

  function handleReset() {
    const target = `/${locale}/products`;
    setMounted(false);
    setVisible(false);
    triggerNavigationSkeleton(target);
    router.push(target);
  }

  return (
    <>
      <button
        type="button"
        onClick={openSheet}
        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-forest-100 hover:bg-forest-100/80 text-forest-900 border border-forest-800/15 px-3.5 min-h-[42px] text-xs font-extrabold transition shrink-0 lg:hidden"
      >
        <SlidersHorizontal size={14} />
        Filter
        {activeCount > 0 && (
          <span className="ml-0.5 inline-flex items-center justify-center w-4 h-4 text-[10px] font-extrabold rounded-full bg-forest-900 text-white">
            {activeCount}
          </span>
        )}
      </button>

      {mounted && (
        <div
          onClick={closeSheet}
          className={`fixed inset-0 z-50 flex items-end justify-center lg:hidden transition-opacity duration-250 ease-out ${
            visible ? 'bg-black/60 opacity-100' : 'bg-black/60 opacity-0'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Filter Katalog Produk"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              transform: visible ? `translateY(${dragY}px)` : 'translateY(100%)',
              transition: dragY > 0 ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="bg-white w-full max-w-lg rounded-t-3xl max-h-[88vh] flex flex-col shadow-2xl will-change-transform"
          >
            {/* Swipe handle + sticky sheet header */}
            <div
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="px-5 pt-3 pb-3 border-b border-line/70 shrink-0 cursor-grab active:cursor-grabbing"
            >
              <div className="w-11 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-lg text-forest-900">Filter Katalog Produk</h2>
                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Tutup filter"
                  className="p-2 rounded-xl border border-line text-slate-600 hover:bg-ivory"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Scrollable form body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4">
              {values.q && <input type="hidden" name="q" value={values.q} />}

              <div className="field">
                <label className="label">Kategori Produk</label>
                <select className="input" name="category" defaultValue={values.category || ''}>
                  <option value="">Semua kategori</option>
                  {categoryOptions.map((opt) => (
                    <option key={opt.slug} value={opt.slug}>
                      {opt.label}
                    </option>
                  ))}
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

              <div className="grid grid-cols-2 gap-3 pt-2 pb-2">
                <button type="button" onClick={handleReset} className="btn btn-outline w-full text-center">
                  Reset Filter
                </button>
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
