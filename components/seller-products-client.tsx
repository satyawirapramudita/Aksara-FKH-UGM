'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Package, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

/**
 * Seller Livestock Listing Manager — matches Figma M5 (Mobile) & D5 (Desktop):
 * Category filter pills, clean cards with Edit, Tandai Terjual/Tersedia, and Hapus with confirmation.
 */
export default function SellerProductsClient({ products }: { products: any[] }) {
  const [filter, setFilter] = useState('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [statusDialog, setStatusDialog] = useState<{ id: string; status: string; title: string } | null>(null);
  const [deleteDialog, setDeleteDialog] = useState<{ id: string; title: string } | null>(null);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) =>
          filter === 'all' ||
          p.availability_status === filter ||
          (p.category_name || '').toLowerCase() === filter
      ),
    [products, filter]
  );

  async function confirmStatusChange() {
    if (!statusDialog) return;
    setBusy(statusDialog.id);
    try {
      const r = await fetch(`/api/products/${statusDialog.id}/availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availability: statusDialog.status }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      location.reload();
    } catch (e: any) {
      alert(e.message || 'Gagal memperbarui status.');
    } finally {
      setBusy(null);
      setStatusDialog(null);
    }
  }

  async function confirmDelete() {
    if (!deleteDialog) return;
    setBusy(deleteDialog.id);
    try {
      const r = await fetch(`/api/products/${deleteDialog.id}`, { method: 'DELETE' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      location.reload();
    } catch (e: any) {
      alert(e.message || 'Gagal menghapus ternak.');
    } finally {
      setBusy(null);
      setDeleteDialog(null);
    }
  }

  return (
    <>
      <div className="flex gap-2 flex-wrap mb-5">
        {[
          ['all', 'Semua'],
          ['available', 'Tersedia'],
          ['sold', 'Terjual'],
          ['pedet', 'Pedet'],
          ['pejantan', 'Pejantan'],
          ['indukan', 'Indukan'],
        ].map(([v, l]) => (
          <button
            key={v}
            type="button"
            onClick={() => setFilter(v)}
            className={`pill px-4 py-2 ${
              filter === v ? 'bg-forest-900 text-white' : 'bg-white border border-line text-muted'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((p) => {
            const isSold = p.availability_status === 'sold';
            return (
              <article className="card p-4 sm:p-5 flex flex-col gap-3.5" key={p.id}>
                <div className="flex gap-3.5 items-start">
                  <img
                    src={p.image_url || '/images/aksara/pedet-sapi.jpg'}
                    className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl shrink-0 border border-line"
                    alt={p.title_id}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="pill pill-green">{p.category_name}</span>
                      <span className={`pill ${isSold ? 'pill-gray' : 'pill-yellow'}`}>
                        {isSold ? 'Terjual' : 'Tersedia'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-forest-900 text-sm sm:text-base mt-1.5 leading-snug">
                      {p.title_id}
                    </h3>
                    <div className="text-xs text-muted mt-1">
                      {[
                        p.age_months != null ? `${p.age_months} bln` : null,
                        p.sex || null,
                        p.body_weight_kg != null ? `${p.body_weight_kg} kg` : null,
                      ]
                        .filter(Boolean)
                        .join(' • ') || 'Data ternak aktif'}
                    </div>
                    <div className="font-extrabold text-sm text-forest-900 mt-1.5">
                      {formatCurrency(p.price_amount_idr, 'id')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-line">
                  <Link
                    href={`/seller/products/${p.id}/edit`}
                    className="btn btn-outline !min-h-[38px] !py-1.5 !px-3.5 !text-xs"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={busy === p.id}
                    onClick={() =>
                      setStatusDialog({
                        id: p.id,
                        status: isSold ? 'available' : 'sold',
                        title: p.title_id,
                      })
                    }
                    className={`btn flex-1 !min-h-[38px] !py-1.5 !px-3 !text-xs ${
                      isSold ? 'btn-primary' : 'btn-yellow'
                    }`}
                  >
                    {isSold ? 'Tandai Tersedia' : 'Tandai Terjual'}
                  </button>
                  <button
                    type="button"
                    disabled={busy === p.id}
                    onClick={() => setDeleteDialog({ id: p.id, title: p.title_id })}
                    className="btn btn-outline !min-h-[38px] !py-1.5 !px-3 !text-xs !text-red-700 !border-red-200 !bg-red-50/60"
                  >
                    <Trash2 size={13} /> Hapus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty">
          <Package size={32} className="mx-auto mb-3" />
          <b>Belum ada ternak di kategori ini</b>
        </div>
      )}

      {statusDialog && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="font-extrabold text-lg text-forest-900">Konfirmasi Perubahan Status</div>
            <p className="text-sm text-muted mt-3">
              Ubah status <b>{statusDialog.title}</b> menjadi{' '}
              <b>{statusDialog.status === 'sold' ? 'Terjual' : 'Tersedia'}</b>? Perubahan langsung tampil pada katalog
              publik.
            </p>
            <div className="flex gap-3 mt-6">
              <button type="button" className="btn btn-outline flex-1" onClick={() => setStatusDialog(null)}>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary flex-1"
                disabled={!!busy}
                onClick={confirmStatusChange}
              >
                {busy ? 'Menyimpan...' : 'Ya, Ubah Status'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteDialog && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="font-extrabold text-lg text-red-700">Hapus Ternak?</div>
            <p className="text-sm text-muted mt-3">
              Apakah Anda yakin ingin menghapus <b>{deleteDialog.title}</b>? Listing yang dihapus akan hilang dari
              katalog publik.
            </p>
            <div className="flex gap-3 mt-6">
              <button type="button" className="btn btn-outline flex-1" onClick={() => setDeleteDialog(null)}>
                Batal
              </button>
              <button
                type="button"
                className="btn !bg-red-700 !text-white flex-1"
                disabled={!!busy}
                onClick={confirmDelete}
              >
                {busy ? 'Menghapus...' : 'Ya, Hapus Ternak'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
