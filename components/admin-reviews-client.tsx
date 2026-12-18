'use client';

import { useCallback, useEffect, useMemo, useState, FormEvent } from 'react';
import Link from 'next/link';
import { RefreshCw, Plus, X, CheckCircle2, Package } from 'lucide-react';
import AdminProductCard from '@/components/admin-product-card';
import { cachedFetchJson, invalidateClientCache } from '@/lib/client-cache';

type NonCattleForm = {
  id?: string;
  categorySlug: 'complete-feed' | 'tali-medis' | 'alat-deteksi-estrus-ib';
  titleId: string;
  priceAmount: string;
  priceUnit: string;
  descriptionId: string;
  ownerName: string;
  ownerWhatsapp: string;
  marketplaceShopee: string;
  marketplaceTokopedia: string;
  imageUrl: string;
};

const EMPTY_FORM: NonCattleForm = {
  categorySlug: 'complete-feed',
  titleId: '',
  priceAmount: '',
  priceUnit: '/ karung',
  descriptionId: '',
  ownerName: '',
  ownerWhatsapp: '',
  marketplaceShopee: '',
  marketplaceTokopedia: '',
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

  async function load(force = false) {
    setLoading(true);
    setError('');
    try {
      const j = await cachedFetchJson('/api/admin/products', { force });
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

  const openEditNonCattle = useCallback((p: any) => {
    setForm({
      id: p.id,
      categorySlug: p.category_slug,
      titleId: p.title_id || '',
      priceAmount: p.price_amount_idr ? String(p.price_amount_idr) : '',
      priceUnit: p.price_unit || '',
      descriptionId: p.description_id || '',
      ownerName: p.owner_name || '',
      ownerWhatsapp: p.owner_whatsapp || '',
      marketplaceShopee: p.shopee_url || '',
      marketplaceTokopedia: p.tokopedia_url || '',
      imageUrl: p.image_url || '/images/aksara/complete-feed.jpg',
    });
    setShowForm(true);
    setMessage('');
    setError('');
  }, []);

  const handleProductPatched = useCallback(
    (id: string, patch: Record<string, any>, toastMessage: string) => {
      setRows((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
      invalidateClientCache('/api/admin/products');
      setError('');
      setMessage(toastMessage);
    },
    []
  );

  const handleCardError = useCallback((msg: string) => {
    setMessage('');
    setError(msg);
  }, []);

  const handleRequestDelete = useCallback((target: { id: string; title: string }) => {
    setDeleteTarget(target);
  }, []);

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
        ownerName: form.ownerName.trim() || undefined,
        ownerWhatsapp: form.ownerWhatsapp.trim() || '',
        marketplaceShopee: form.marketplaceShopee.trim() || '',
        marketplaceTokopedia: form.marketplaceTokopedia.trim() || '',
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
      invalidateClientCache('/api/admin/products');
      await load(true);
    } catch {
      setError('Terjadi kesalahan jaringan saat menyimpan produk.');
    } finally {
      setSaving(false);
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
      const removedId = deleteTarget.id;
      const removedTitle = deleteTarget.title;
      setRows((prev) => prev.filter((item) => item.id !== removedId));
      invalidateClientCache('/api/admin/products');
      setMessage(`Produk "${removedTitle}" berhasil dihapus.`);
      setDeleteTarget(null);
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
        <button type="button" onClick={() => load(true)} className="btn btn-outline !min-h-[38px] !py-1 !px-3 text-xs">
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
                Perubahan langsung tayang di katalog publik. Tautan marketplace dan kontak WhatsApp bersifat opsional.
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
              <label className="label">URL Foto Produk</label>
              <input
                className="input"
                value={form.imageUrl}
                onChange={(e) => setForm((s) => ({ ...s, imageUrl: e.target.value }))}
                placeholder="/images/aksara/complete-feed.jpg"
              />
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
              <label className="label">Nama Kontak Penanggung Jawab (Opsional)</label>
              <input
                className="input"
                value={form.ownerName}
                onChange={(e) => setForm((s) => ({ ...s, ownerName: e.target.value }))}
                placeholder="Contoh: Tim Aksara FKH UGM"
              />
            </div>

            <div className="field">
              <label className="label">Nomor WhatsApp Kontak (Opsional, +62)</label>
              <input
                className="input"
                value={form.ownerWhatsapp}
                onChange={(e) => setForm((s) => ({ ...s, ownerWhatsapp: e.target.value }))}
                placeholder="+628..."
              />
            </div>

            <div className="field">
              <label className="label">Tautan Shopee (Opsional, HTTPS)</label>
              <input
                className="input"
                type="url"
                value={form.marketplaceShopee}
                onChange={(e) => setForm((s) => ({ ...s, marketplaceShopee: e.target.value }))}
                placeholder="https://shopee.co.id/... (kosongkan jika tidak ada)"
              />
            </div>

            <div className="field">
              <label className="label">Tautan Tokopedia (Opsional, HTTPS)</label>
              <input
                className="input"
                type="url"
                value={form.marketplaceTokopedia}
                onChange={(e) => setForm((s) => ({ ...s, marketplaceTokopedia: e.target.value }))}
                placeholder="https://tokopedia.com/... (kosongkan jika tidak ada)"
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

      {/* ISOLATED MICRO-FRONTEND PRODUCT CARDS (PER-CARD RELOAD ONLY) */}
      {loading ? (
        <div className="empty">Memuat daftar produk...</div>
      ) : filtered.length ? (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((p) => (
            <AdminProductCard
              key={p.id}
              product={p}
              onEditNonCattle={openEditNonCattle}
              onRequestDelete={handleRequestDelete}
              onProductPatched={handleProductPatched}
              onError={handleCardError}
            />
          ))}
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
