import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Formats price compactly for 2-column mobile cards (e.g., Rp 245rb, Rp 14,5jt).
 */
function formatCompactPrice(amount?: number | null): string {
  if (!amount || amount <= 0) return 'Hubungi';
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000;
    const formatted = Number.isInteger(jt) ? String(jt) : jt.toFixed(1).replace('.', ',');
    return `Rp ${formatted}jt`;
  }
  if (amount >= 1_000) {
    return `Rp ${Math.round(amount / 1_000)}rb`;
  }
  return `Rp ${amount}`;
}

/**
 * Responsive Product Card — 1:1 with Figma MP4 (Mobile 2-Col) & Desktop Public / Produk.
 * - Mobile (< sm): Padded rounded thumbnail inside white card, category pill below photo,
 *   2-line title, 1-line subtitle, compact price & "Beli →" / "Detail →" footer.
 * - Desktop (>= sm): Full-bleed card image with status overlay badge, description excerpt,
 *   and spacious footer.
 */
export default function ProductCard({ p, locale = 'id' }: { p: any; locale?: string }) {
  const available = p.availability === 'available';
  const sold = p.availability === 'sold';
  const research = p.category === 'tali-medis' || p.category === 'alat-deteksi-estrus-ib';
  const isResearchShowcase = research && p.commercialization !== 'approved';
  const isFeed = p.category === 'complete-feed';

  const statusLabel = isResearchShowcase
    ? 'Riset'
    : p.availability === 'preorder_open'
    ? 'Pre-order'
    : available
    ? 'Tersedia'
    : sold
    ? 'Terjual'
    : p.availability === 'out_of_stock'
    ? 'Stok Habis'
    : 'Tidak tersedia';

  const shortCategory =
    p.category === 'complete-feed'
      ? 'Pakan'
      : p.category === 'alat-deteksi-estrus-ib'
      ? 'Inseminator'
      : p.category === 'tali-medis'
      ? 'Tali Medis'
      : p.category === 'pedet-sapi'
      ? 'Pedet'
      : p.category === 'pejantan-sapi'
      ? 'Pejantan'
      : p.category === 'indukan-sapi'
      ? 'Indukan'
      : p.categoryLabel;

  const mobilePriceText = p.isDemo
    ? 'Demo'
    : isResearchShowcase
    ? 'Riset'
    : formatCompactPrice(p.priceAmount);

  const desktopPriceText = p.isDemo
    ? 'Demo'
    : isResearchShowcase
    ? 'Showcase Riset'
    : `${formatCurrency(p.priceAmount, 'id')}${p.priceUnit ? ` ${p.priceUnit}` : ''}`;

  const mobileCta = isFeed ? 'Beli' : 'Detail';

  return (
    <article className="card card-hover flex flex-col overflow-hidden bg-white">
      {/* Thumbnail: inset rounded on mobile (MP4), full-bleed with status badge on desktop */}
      <Link href={`/${locale}/products/${p.slug}`} className="relative block p-2 pb-0 sm:p-0 bg-white sm:bg-ivory">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl sm:rounded-none bg-ivory">
          <Image
            src={
              p.imageUrl ||
              '/images/aksara/pedet-sapi.jpg'
            }
            alt={p.isDemo ? 'Gambar ilustrasi data demo' : p.imageAlt || p.title}
            fill
            sizes="(max-width: 640px) 46vw, (max-width: 1280px) 32vw, 310px"
            className="object-cover"
          />
        </div>
        <span
          className={`hidden sm:inline-flex absolute top-3 left-3 pill ${
            available && !isResearchShowcase ? 'pill-green' : sold ? 'pill-gray' : 'pill-yellow'
          }`}
        >
          {statusLabel}
        </span>
        {p.isDemo && (
          <span className="hidden sm:inline-flex absolute top-3 right-3 pill pill-yellow">
            DEMO
          </span>
        )}
      </Link>

      {/* Body */}
      <div className="p-2.5 pt-2 sm:p-5 flex-1 flex flex-col min-w-0">
        {/* Mobile category pill (matches MP4) */}
        <span className="sm:hidden self-start inline-flex items-center rounded-full bg-forest-100 text-forest-800 px-2 py-0.5 text-[10px] font-bold leading-tight">
          {shortCategory}
        </span>
        {/* Desktop category eyebrow */}
        <div className="hidden sm:block text-xs font-extrabold text-forest-700 truncate">
          {p.categoryLabel}
        </div>

        <Link href={`/${locale}/products/${p.slug}`} className="block">
          <h3 className="font-extrabold text-forest-900 text-xs sm:text-base leading-snug mt-1.5 line-clamp-2">
            {p.title}
          </h3>
        </Link>
        <div className="text-[10.5px] sm:text-xs text-muted mt-1 truncate">
          {isResearchShowcase ? 'Inovasi FKH UGM' : p.groupName}
        </div>
        <p className="hidden sm:line-clamp-2 sm:block text-sm text-muted mt-2">{p.description}</p>
      </div>

      {/* Footer */}
      <div className="px-2.5 pb-2.5 pt-1 sm:px-5 sm:pb-4 sm:pt-3 sm:border-t sm:border-line flex items-center justify-between gap-1.5 min-w-0">
        <div className="text-[11px] sm:text-sm font-extrabold text-forest-900 truncate">
          <span className="sm:hidden">{mobilePriceText}</span>
          <span className="hidden sm:inline">{desktopPriceText}</span>
        </div>
        <Link
          href={`/${locale}/products/${p.slug}`}
          className="inline-flex items-center gap-0.5 text-[11px] sm:text-sm font-extrabold text-forest-800 shrink-0"
        >
          <span className="sm:hidden inline-flex items-center gap-0.5">
            {mobileCta} <ArrowRight size={11} />
          </span>
          <span className="hidden sm:inline-flex items-center gap-0.5">
            Detail <ArrowUpRight size={15} />
          </span>
        </Link>
      </div>
    </article>
  );
}
