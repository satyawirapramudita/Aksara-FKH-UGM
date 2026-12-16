'use client';

import { useEffect, useMemo, useState, FormEvent } from 'react';
import Link from 'next/link';
import { RefreshCw, Plus, Trash2, X, CheckCircle2, Package } from 'lucide-react';
import { formatCurrency, isSellerLivestockCategory } from '@/lib/utils';

type NonCattleForm = {
  id?: string;
  categorySlug: 'complete-feed' | 'tali-medis' | 'alat-deteksi-estrus-ib';
  displayMode: 'commercial' | 'research_showcase';
  titleId: string;
  priceAmount: string;
  priceUnit: string;
  descriptionId: string;
  marketplaceShopee: string;
  imageUrl: string;
};

const EMPTY_FORM: NonCattleForm = {
  categorySlug: 'complete-feed',
  displayMode: 'commercial',
  titleId: '',
  priceAmount: '',
  priceUnit: '/ karung',
  descriptionId: '',
  marketplaceShopee: '',
  imageUrl: '/images/aksara/complete-feed.jpg',
};

/**
 * Admin Product Manager — matches Figma A3/DA3 (Kelola Produk) & A4/DA4 (Form Produk Admin).
 * - Uniform Seller-style cards (Edit, Tandai Terjual/Tersedia, Hapus) for ALL products.
 * - Inline Form Produk Admin (Non-Sapi) aligned 1:1 with Detail Produk.
 * - Direct link to 3-step cattle form (/seller/products/new & /edit) for Admin cattle management.
 */
export default function AdminReviewsClient() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<NonCattleForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const r = await fetch('/api/admin/products');
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal memuat daftar produk.');
      setRows(j.products || []);
    } catch (e: any) {
      setError(e.message || 'Gagal memuat produk.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return rows;
    return rows.filter((p) => p.category_slug === filter);
  }, [rows, filter]);

  function openNewNonCattle() {
    setForm(EMPTY_FORM);
    setShowForm(true);
    setMessage('');
    setError('');
  }

  function openEditNonCattle(p: any) {
    setForm({
      id: p.id,
      categorySlug: p.category_slug,
      displayMode: p.commercialization_status === 'approved' ? 'commercial' : 'research_showcase',
      titleId: p.title_id || '',
      priceAmount: p.price_amount_idr ? String(p.price_amount_idr) : '',
      priceUnit: p.price_unit || '',
      descriptionId: p.description_id || '',
      marketplaceShopee: p.shopee_url || '',
      imageUrl: p.image_url || '/images/aksara/complete-feed.jpg',
    });
    setShowForm(true);
    setMessage('');
    setError('');
  }

  async function saveNonCattle(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        categorySlug: form.categorySlug,
        partnerGroupId: 'group-sedyo-makmur',
        titleId: form.titleId,
        descriptionId: form.descriptionId,
        priceAmount: form.priceAmount ? Number(form.priceAmount) : null,
        priceUnit: form.priceUnit || null,
        priceType: form.priceAmount ? 'fixed' : 'contact_for_quote',
        displayMode: form.displayMode,
        marketplaceShopee: form.marketplaceShopee || '',
        mediaUrls: form.imageUrl ? [form.imageUrl] : [],
      };
      const url = form.id ? `/api/products/${form.id}` : '/api/products';
      const method = form.id ? 'PUT' : 'POST';
      const r = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal menyimpan produk.');
        return;
      }
      setMessage(form.id ? 'Produk berhasil diperbarui dan ditayangkan.' : 'Produk baru berhasil ditambahkan dan tayang.');
      setShowForm(false);
      await load();
    } catch {
      setError('Terjadi kesalahan jaringan saat menyimpan produk.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(p: any) {
    setBusy(p.id);
    setError('');
    try {
      const nextStatus = p.availability_status === 'sold' ? 'available' : 'sold';
      const r = await fetch(`/api/products/${p.id}/availability`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availability: nextStatus }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setMessage(`Status "${p.title_id}" diubah menjadi ${nextStatus === 'sold' ? 'Terjual' : 'Tersedia'}.`);
      await load();
    } catch (e: any) {
      setError(e.message || 'Gagal mengubah status produk.');
    } finally {
      setBusy(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(deleteTarget.id);
    setError('');
    try {
      const r = await fetch(`/api/products/${deleteTarget.id}`, { method: 'DELETE' });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setMessage(`Produk "${deleteTarget.title}" berhasil dihapus.`);
      setDeleteTarget(null);
      await load();
    } catch (e: any) {
      setError(e.message || 'Gagal menghapus produk.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* TOP ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={openNewNonCattle} className="btn btn-primary !min-h-[40px] !py-1.5 text-xs">
            <Plus size={15} /> Produk Non-Sapi
          </button>
          <Link href="/seller/products/new" className="btn btn-outline !min-h-[40px] !py-1.5 text-xs">
            <Plus size={15} /> Tambah Ternak Sapi
          </Link>
        </div>
        <button type="button" onClick={load} className="btn btn-outline !min-h-[38px] !py-1 !px-3 text-xs">
          <RefreshCw size={14} /> Muat Ulang
        </button>
      </div>

      {message && (
        <div className="notice notice-green flex items-center gap-2">
          <CheckCircle2 size={16} /> {message}
        </div>
      )}
      {error && <div className="notice notice-red">{error}</div>}

      {/* FORM PRODUK ADMIN (NON-SAPI — 1:1 DENGAN FIGMA A4 & DA4) */}
      {showForm && (
        <form onSubmit={saveNonCattle} className="card p-6 space-y-4 border-2 border-forest-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="h3 text-forest-900">
                {form.id ? 'Edit Produk Admin (Non-Sapi)' : 'Tambah Produk Admin (Pakan, Tali Medis & Inseminator)'}
              </h2>
              <p className="text-xs text-muted mt-1">
                Perubahan langsung tayang di katalog publik. Tombol Konsultasi WA Admin terhubung otomatis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs"
            >
              <X size={14} /> Tutup
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="field">
              <label className="label">Kategori Produk *</label>
              <select
                className="input"
                value={form.categorySlug}
                onChange={(e) =>
                  setForm((s) => ({ ...s, categorySlug: e.target.value as NonCattleForm['categorySlug'] }))
                }
              >
                <option value="complete-feed">Pakan (Complete Feed)</option>
                <option value="alat-deteksi-estrus-ib">Inseminator (Deteksi Estrus &amp; IB)</option>
                <option value="tali-medis">Tali Medis Penanganan Distokia</option>
              </select>
            </div>

            <div className="field">
              <label className="label">Status Penayangan *</label>
              <select
                className="input"
                value={form.displayMode}
                onChange={(e) =>
                  setForm((s) => ({ ...s, displayMode: e.target.value as NonCattleForm['displayMode'] }))
                }
              >
                <option value="commercial">Tersedia / Komersial</option>
                <option value="research_showcase">Showcase Riset</option>
              </select>
            </div>

            <div className="field sm:col-span-2">
              <label className="label">Nama Produk *</label>
              <input
                className="input"
                value={form.titleId}
                onChange={(e) => setForm((s) => ({ ...s, titleId: e.target.value }))}
                required
                minLength={5}
                placeholder="Contoh: Complete Feed Sapi Potong 50 kg"
              />
            </div>

            <div className="field">
              <label className="label">Harga (IDR, Opsional)</label>
              <input
                className="input"
                type="number"
                min={0}
                value={form.priceAmount}
                onChange={(e) => setForm((s) => ({ ...s, priceAmount: e.target.value }))}
                placeholder="245000"
              />
            </div>

            <div className="field">
              <label className="label">Satuan (Opsional)</label>
              <input
                className="input"
                value={form.priceUnit}
                onChange={(e) => setForm((s) => ({ ...s, priceUnit: e.target.value }))}
                placeholder="/ karung"
              />
            </div>

            <div className="field sm:col-span-2">
              <label className="label">Deskripsi &amp; Spesifikasi *</label>
              <textarea
                className="input min-h-24"
                value={form.descriptionId}
                onChange={(e) => setForm((s) => ({ ...s, descriptionId: e.target.value }))}
                required
                minLength={10}
              />
            </div>

            <div className="field">
              <label className="label">Tautan Shopee / Tokopedia (Opsional, HTTPS)</label>
              <input
                className="input"
                type="url"
                value={form.marketplaceShopee}
                onChange={(e) => setForm((s) => ({ ...s, marketplaceShopee: e.target.value }))}
                placeholder="https://shopee.co.id/..."
              />
            </div>

            <div className="field">
              <label className="label">URL Foto Produk</label>
              <input
                className="input"
                value={form.imageUrl}
                onChange={(e) => setForm((s) => ({ ...s, imageUrl: e.target.value }))}
                placeholder="/images/aksara/complete-feed.jpg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Menyimpan...' : 'Simpan & Tayangkan'}
            </button>
          </div>
        </form>
      )}

      {/* CATEGORY FILTER CHIPS */}
      <div className="flex gap-2 flex-wrap">
        {[
          ['all', `Semua (${rows.length})`],
          ['pedet-sapi', 'Pedet'],
          ['pejantan-sapi', 'Pejantan'],
          ['indukan-sapi', 'Indukan'],
          ['complete-feed', 'Pakan'],
          ['alat-deteksi-estrus-ib', 'Inseminator'],
          ['tali-medis', 'Tali Medis'],
        ].map(([v, l]) => (
          <button
            key={v}
            type="button"
            onClick={() => setFilter(v)}
            className={`pill px-3.5 py-1.5 text-xs ${
              filter === v ? 'bg-forest-900 text-white' : 'bg-white border border-line text-muted'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* UNIFORM PRODUCT LIST (MATCHING SELLER M5 & D5 CARDS) */}
      {loading ? (
        <div className="empty">Memuat daftar produk...</div>
      ) : filtered.length ? (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((p) => {
            const isCattle = isSellerLivestockCategory(p.category_slug);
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
                      {isCattle
                        ? [p.owner_name || p.group_name, p.age_months != null ? `${p.age_months} bln` : null, p.body_weight_kg != null ? `${p.body_weight_kg} kg` : null]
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

                <div className="flex items-center gap-2 pt-2 border-t border-line">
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
                      onClick={() => openEditNonCattle(p)}
                      className="btn btn-outline !min-h-[38px] !py-1.5 !px-3.5 !text-xs"
                    >
                      Edit
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy === p.id}
                    onClick={() => toggleAvailability(p)}
                    className="btn btn-yellow flex-1 !min-h-[38px] !py-1.5 !px-3 !text-xs"
                  >
                    {isSold ? 'Tandai Tersedia' : 'Tandai Terjual'}
                  </button>
                  <button
                    type="button"
                    disabled={busy === p.id}
                    onClick={() => setDeleteTarget({ id: p.id, title: p.title_id })}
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
          <b>Belum ada produk di kategori ini</b>
        </div>
      )}

      {deleteTarget && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="font-extrabold text-lg text-red-700">Hapus Produk?</div>
            <p className="text-sm text-muted mt-3">
              Yakin ingin menghapus <b>{deleteTarget.title}</b> dari katalog publik?
            </p>
            <div className="flex gap-3 mt-6">
              <button type="button" className="btn btn-outline flex-1" onClick={() => setDeleteTarget(null)}>
                Batal
              </button>
              <button
                type="button"
                className="btn !bg-red-700 !text-white flex-1"
                disabled={!!busy}
                onClick={confirmDelete}
              >
                {busy ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
