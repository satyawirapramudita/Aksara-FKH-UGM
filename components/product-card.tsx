import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Responsive Product Card.
 * - Mobile (< sm): Compact 2-column card (tight padding, clamped 2-line title, single-line price & CTA).
 * - Desktop (>= sm): Full card with description excerpt and spacious layout.
 */
export default function ProductCard({ p, locale = 'id' }: { p: any; locale?: string }) {
  const available = p.availability === 'available';
  const sold = p.availability === 'sold';
  const research = p.category === 'tali-medis' || p.category === 'alat-deteksi-estrus-ib';
  const isResearchShowcase = research && p.commercialization !== 'approved';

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

  const priceText = p.isDemo
    ? 'Demo'
    : isResearchShowcase
    ? 'Showcase Riset'
    : `${formatCurrency(p.priceAmount, 'id')}${p.priceUnit ? ` ${p.priceUnit}` : ''}`;

  return (
    <article className="card card-hover flex flex-col overflow-hidden">
      <Link href={`/${locale}/products/${p.slug}`} className="relative block bg-ivory">
        <img
          src={
            p.imageUrl ||
            'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1000&q=80'
          }
          alt={p.isDemo ? 'Gambar ilustrasi data demo' : p.imageAlt || p.title}
          className="w-full aspect-[4/3] object-cover"
        />
        <span
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 pill !text-[9px] !px-2 !py-0.5 sm:!text-xs sm:!px-2.5 sm:!py-1 ${
            available && !isResearchShowcase ? 'pill-green' : sold ? 'pill-gray' : 'pill-yellow'
          }`}
        >
          {statusLabel}
        </span>
        {p.isDemo && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 pill pill-yellow !text-[9px] !px-2 !py-0.5 sm:!text-xs sm:!px-2.5 sm:!py-1">
            DEMO
          </span>
        )}
      </Link>

      <div className="p-2.5 sm:p-5 flex-1 flex flex-col min-w-0">
        <div className="text-[10px] sm:text-xs font-extrabold text-forest-700 truncate">
          {p.categoryLabel}
        </div>
        <Link href={`/${locale}/products/${p.slug}`} className="block">
          <h3 className="font-extrabold text-forest-900 text-xs sm:text-base leading-snug mt-1 sm:mt-1.5 line-clamp-2">
            {p.title}
          </h3>
        </Link>
        <div className="text-[10px] sm:text-xs text-muted mt-1 truncate">{p.groupName}</div>
        <p className="hidden sm:line-clamp-2 sm:block text-sm text-muted mt-2">{p.description}</p>
      </div>

      <div className="px-2.5 pb-2.5 pt-2 sm:px-5 sm:pb-4 sm:pt-3 border-t border-line flex items-center justify-between gap-1.5 min-w-0">
        <div className="text-[11px] sm:text-sm font-extrabold text-forest-900 truncate">{priceText}</div>
        <Link
          href={`/${locale}/products/${p.slug}`}
          className="inline-flex items-center gap-0.5 text-[11px] sm:text-sm font-extrabold text-forest-700 shrink-0"
        >
          Detail <ArrowUpRight size={13} className="sm:w-4 sm:h-4" />
        </Link>
      </div>
    </article>
  );
}
