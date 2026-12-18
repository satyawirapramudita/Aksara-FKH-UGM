'use client';

import { TouchEvent, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export type GalleryMediaItem = {
  id: string;
  url: string;
  alt: string | null;
};

/**
 * Interactive Product Image Gallery for Public Product Detail (Mobile & Desktop).
 * - Displays the active photo with Left/Right navigation arrows and touch-swipe support.
 * - Renders clickable thumbnail previews below the main photo; the active outline
 *   dynamically tracks the currently highlighted image when sliding or clicking.
 */
export default function ProductGallery({
  media,
  fallbackAlt,
  isDemo = false,
}: {
  media: GalleryMediaItem[];
  fallbackAlt: string;
  isDemo?: boolean;
}) {
  const items: GalleryMediaItem[] =
    media.length > 0
      ? media
      : [
          {
            id: 'fallback',
            url: '/images/aksara/pedet-sapi.jpg',
            alt: fallbackAlt,
          },
        ];

  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const total = items.length;
  const current = items[activeIdx] || items[0];

  function goPrev() {
    setActiveIdx((prev) => (prev === 0 ? total - 1 : prev - 1));
  }

  function goNext() {
    setActiveIdx((prev) => (prev === total - 1 ? 0 : prev + 1));
  }

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (touchStartXRef.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    if (delta > 40) goPrev();
    else if (delta < -40) goNext();
    touchStartXRef.current = null;
  }

  return (
    <div className="space-y-3 sm:space-y-3.5">
      {/* Main Highlighted Image with Left / Right Arrows (LCP Priority) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[4/3] group rounded-2xl overflow-hidden bg-white border border-line select-none"
      >
        <Image
          src={current.url}
          alt={isDemo ? 'Gambar demonstrasi' : current.alt || fallbackAlt}
          fill
          priority={activeIdx === 0}
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover transition-opacity duration-200"
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-forest-900 shadow-md border border-line/60 grid place-items-center transition active:scale-95"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-forest-900 shadow-md border border-line/60 grid place-items-center transition active:scale-95"
            >
              <ChevronRight size={20} />
            </button>

            <div className="absolute bottom-3 right-3 rounded-full bg-forest-950/75 text-white text-[11px] font-bold px-2.5 py-1 backdrop-blur-sm">
              {activeIdx + 1} / {total}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail Previews Underneath with Dynamic Active Outline */}
      {total > 1 && (
        <div
          role="tablist"
          aria-label="Galeri foto produk"
          className="grid grid-cols-4 gap-2.5 sm:gap-3"
        >
          {items.map((m, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={m.id || idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Tampilkan foto ${idx + 1}`}
                onClick={() => setActiveIdx(idx)}
                className={`relative aspect-[4/3] rounded-xl overflow-hidden bg-white border-2 transition-all duration-150 focus:outline-none ${
                  isActive
                    ? 'border-forest-900 ring-2 ring-forest-900/25 opacity-100 scale-[1.01]'
                    : 'border-line opacity-70 hover:opacity-100 hover:border-forest-700/50'
                }`}
              >
                <Image
                  src={m.url}
                  alt={m.alt || `${fallbackAlt} — foto ${idx + 1}`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
