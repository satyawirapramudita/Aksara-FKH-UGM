'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export const CATALOG_FILTER_EVENT = 'aksara:catalog-filter-loading';

/**
 * Dispatches the scoped product-grid skeleton event when filtering inside /id/products.
 */
export function triggerCatalogGridSkeleton(category?: string | null) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(CATALOG_FILTER_EVENT, {
      detail: { category: category ?? null },
    })
  );
}

/**
 * Product-results-only skeleton matching the red-box area (count bar + 2/3-col product grid).
 */
export function ProductGridSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat daftar produk" className="space-y-5">
      <div className="hidden lg:flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-80" />
        </div>
        <Skeleton className="h-3.5 w-36" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-56" />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card p-2.5 sm:p-4 space-y-3 bg-white">
              <Skeleton className="w-full aspect-[4/3] rounded-xl" />
              <Skeleton className="h-4 w-20 rounded-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
              <div className="flex justify-between pt-2 sm:border-t sm:border-line">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-12" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Wraps ONLY the product results region on /id/products.
 * When the user filters/searches while already on /id/products, ONLY this region
 * transitions into ProductGridSkeleton while the header, title band, sidebar filter,
 * and category pills stay 100% static.
 */
export function CatalogResultsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const startedAtRef = useRef<number>(0);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!loading) return;
    const elapsed = Date.now() - startedAtRef.current;
    const remaining = Math.max(0, 50 - elapsed);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => {
      setLoading(false);
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
    }, remaining);

    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, [pathname, searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    function handleCatalogFilter() {
      startedAtRef.current = Date.now();
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      setLoading(true);
      safetyTimerRef.current = setTimeout(() => setLoading(false), 12000);
    }

    window.addEventListener(CATALOG_FILTER_EVENT, handleCatalogFilter);
    return () => {
      window.removeEventListener(CATALOG_FILTER_EVENT, handleCatalogFilter);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    };
  }, []);

  if (loading) {
    return <ProductGridSkeleton />;
  }

  return <>{children}</>;
}

/**
 * Optimistic Category Pill Tabs for Mobile & Desktop on /id/products.
 * Immediately highlights the clicked pill while CatalogResultsShell shows the grid skeleton.
 */
export function CatalogCategoryPills({
  locale,
  activeCategory,
  totalVisibleCount,
  categories,
  variant,
}: {
  locale: string;
  activeCategory: string;
  totalVisibleCount: number;
  categories: Array<{ slug: string; shortLabel: string }>;
  variant: 'mobile' | 'desktop';
}) {
  const searchParams = useSearchParams();
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);

  useEffect(() => {
    setPendingSlug(null);
  }, [searchParams]);

  const effectiveSlug = pendingSlug ?? activeCategory;
  const pills: Array<[string, string]> = [
    ['', `Semua (${totalVisibleCount})`],
    ...categories.map((c) => [c.slug, c.shortLabel] as [string, string]),
  ];

  return (
    <div
      className={
        variant === 'mobile'
          ? 'flex flex-wrap items-center gap-1.5'
          : 'hidden lg:flex flex-wrap items-center gap-2 mb-5'
      }
    >
      {pills.map(([slug, label]) => {
        const active = effectiveSlug === slug;
        const href = slug ? `/${locale}/products?category=${slug}` : `/${locale}/products`;
        return (
          <Link
            key={slug || 'all'}
            href={href}
            prefetch={true}
            onClick={() => {
              if (slug !== effectiveSlug) {
                setPendingSlug(slug);
              }
            }}
            className={
              variant === 'mobile'
                ? `px-3 py-1.5 rounded-full text-[11px] font-bold transition ${
                    active
                      ? 'bg-forest-900 text-white'
                      : 'bg-ivory text-forest-900 border border-line/70 hover:bg-forest-50'
                  }`
                : `px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                    active
                      ? 'bg-forest-900 text-white border-forest-900'
                      : 'bg-white text-forest-900 border-line hover:bg-ivory'
                  }`
            }
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
