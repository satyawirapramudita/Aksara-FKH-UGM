'use client';

import React, { memo, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, Trash2 } from 'lucide-react';
import { formatCurrency, isSellerLivestockCategory } from '@/lib/utils';

export type AdminProductCardProps = {
  product: any;
  onEditNonCattle: (product: any) => void;
  onRequestDelete: (target: { id: string; title: string }) => void;
  onProductPatched: (id: string, patch: Record<string, any>, toastMessage: string) => void;
  onError: (errorMessage: string) => void;
};

/**
 * Isolated Micro-Frontend Product Card for Admin Portal (/admin/reviews).
 * - Owns its own async mutation lifecycle (visibility & availability) so only this
 *   individual card shows an inline loading shimmer and re-renders on update.
 * - Wrapped in React.memo so sibling product cards are completely unaffected.
 */
function AdminProductCardInner({
  product: p,
  onEditNonCattle,
  onRequestDelete,
  onProductPatched,
  onError,
}: AdminProductCardProps) {
  const [busyAction, setBusyAction] = useState<'visibility' | 'availability' | null>(null);

  const isCattle = isSellerLivestockCategory(p.category_slug);
  const isSold = p.availability_status === 'sold';
  const isHidden = p.public_visibility === 0;

  async function handleToggleAvailability() {
    setBusyAction('availability');
    try {
      const nextStatus = isSold ? 'available' : 'sold';
      const r = await fetch(`/api/products/${p.id}/availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availability: nextStatus }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal mengubah status produk.');
      onProductPatched(
        p.id,
        { availability_status: nextStatus },
        `Status "${p.title_id}" diubah menjadi ${nextStatus === 'sold' ? 'Terjual' : 'Tersedia'}.`
      );
    } catch (e: any) {
      onError(e?.message || 'Gagal mengubah status produk.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handleToggleVisibility() {
    setBusyAction('visibility');
    try {
      const nextVisible = isHidden;
      const r = await fetch(`/api/admin/products/${p.id}/visibility`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: nextVisible }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal mengubah visibilitas produk.');
      onProductPatched(
        p.id,
        { public_visibility: j.public_visibility },
        nextVisible
          ? `Produk "${p.title_id}" kembali ditampilkan di katalog publik.`
          : `Produk "${p.title_id}" disembunyikan dari katalog publik.`
      );
    } catch (e: any) {
      onError(e?.message || 'Gagal mengubah visibilitas produk.');
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <article
      className={`relative card p-4 sm:p-5 flex flex-col gap-3.5 transition ${
        isHidden ? 'border-dashed bg-ivory/70' : ''
      }`}
    >
      {/* Card-scoped loading shimmer overlay (only this card reloads) */}
      {busyAction && (
        <div
          aria-busy="true"
          aria-label="Memperbarui produk"
          className="absolute inset-0 z-10 rounded-2xl bg-white/80 backdrop-blur-[1.5px] p-4 sm:p-5 flex flex-col justify-between"
        >
          <div className="flex gap-3.5 items-start">
            <div className="skeleton-shimmer w-20 h-20 sm:w-24 sm:h-24 rounded-xl shrink-0" />
            <div className="flex-1 space-y-2.5 pt-1">
              <div className="flex gap-2">
                <div className="skeleton-shimmer h-5 w-20 rounded-full" />
                <div className="skeleton-shimmer h-5 w-16 rounded-full" />
              </div>
              <div className="skeleton-shimmer h-4 w-4/5 rounded-md" />
              <div className="skeleton-shimmer h-3 w-3/5 rounded-md" />
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-forest-800 py-1.5">
            <Loader2 size={14} className="animate-spin" />
            {busyAction === 'visibility'
              ? isHidden
                ? 'Menampilkan produk...'
                : 'Menyembunyikan produk...'
              : 'Memperbarui status...'}
          </div>
        </div>
      )}

      <div className={`flex gap-3.5 items-start ${isHidden ? 'opacity-80' : ''}`}>
        <img
          src={p.image_url || '/images/aksara/pedet-sapi.jpg'}
          loading="lazy"
          decoding="async"
          className={`w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl shrink-0 border border-line ${
            isHidden ? 'grayscale' : ''
          }`}
          alt={p.title_id}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            <span className="pill pill-green">{p.category_name}</span>
            <span className={`pill ${isSold ? 'pill-gray' : 'pill-yellow'}`}>
              {isSold ? 'Terjual' : 'Tersedia'}
            </span>
            {!isCattle && isHidden && (
              <span className="pill pill-gray inline-flex items-center gap-1">
                <EyeOff size={11} /> Disembunyikan
              </span>
            )}
          </div>
          <h3 className="font-extrabold text-forest-900 text-sm sm:text-base mt-1.5 leading-snug">
            {p.title_id}
          </h3>
          <div className="text-xs text-muted mt-1">
            {isCattle
              ? [
                  p.owner_name || p.group_name,
                  p.age_months != null ? `${p.age_months} bln` : null,
                  p.body_weight_kg != null ? `${p.body_weight_kg} kg` : null,
                ]
                  .filter(Boolean)
                  .join(' • ')
              : `Dikelola Admin • ${p.commercialization_status === 'approved' ? 'Komersial' : 'Showcase Riset'}`}
          </div>
          <div className="font-extrabold text-sm text-forest-900 mt-1.5">
            {p.price_amount_idr
              ? `${formatCurrency(p.price_amount_idr, 'id')}${p.price_unit ? ` ${p.price_unit}` : ''}`
              : isCattle
              ? 'Hubungi untuk harga'
              : 'Showcase Riset'}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line">
        {isCattle ? (
          <Link
            href={`/seller/products/${p.id}/edit`}
            className="btn btn-outline !min-h-[38px] !py-1.5 !px-3.5 !text-xs"
          >
            Edit
          </Link>
        ) : (
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={() => onEditNonCattle(p)}
            className="btn btn-outline !min-h-[38px] !py-1.5 !px-3.5 !text-xs"
          >
            Edit
          </button>
        )}

        <button
          type="button"
          disabled={Boolean(busyAction)}
          onClick={handleToggleAvailability}
          className={`btn flex-1 !min-h-[38px] !py-1.5 !px-3 !text-xs ${
            isSold ? 'btn-primary' : 'btn-yellow'
          }`}
        >
          {isSold ? 'Tandai Tersedia' : 'Tandai Terjual'}
        </button>

        {!isCattle && (
          <button
            type="button"
            disabled={Boolean(busyAction)}
            onClick={handleToggleVisibility}
            className={`btn !min-h-[38px] !py-1.5 !px-3 !text-xs ${
              isHidden ? 'btn-primary' : 'btn-outline !text-slate-700'
            }`}
          >
            {isHidden ? (
              <>
                <Eye size={13} /> Tampilkan
              </>
            ) : (
              <>
                <EyeOff size={13} /> Sembunyikan
              </>
            )}
          </button>
        )}

        <button
          type="button"
          disabled={Boolean(busyAction)}
          onClick={() => onRequestDelete({ id: p.id, title: p.title_id })}
          className="btn btn-outline !min-h-[38px] !py-1.5 !px-3 !text-xs !text-red-700 !border-red-200 !bg-red-50/60"
        >
          <Trash2 size={13} /> Hapus
        </button>
      </div>
    </article>
  );
}

const AdminProductCard = memo(AdminProductCardInner);
export default AdminProductCard;
