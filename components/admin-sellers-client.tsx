'use client';

import { useEffect, useMemo, useState, FormEvent } from 'react';
import { RefreshCw, Pencil, ShieldAlert, X, CheckCircle2, Search, UserPlus } from 'lucide-react';

type SellerRow = {
  id: string;
  display_name: string;
  email: string | null;
  whatsapp_number: string | null;
  partner_group_id: string | null;
  group_name: string | null;
  account_status: string;
};

type EditForm = {
  displayName: string;
  whatsapp: string;
  email: string;
  partnerGroupId: string;
  accountStatus: 'active' | 'suspended' | 'revoked';
};

type CreateForm = {
  displayName: string;
  whatsapp: string;
  email: string;
  password: string;
  partnerGroupId: string;
  accountStatus: 'active' | 'suspended';
};

const EMPTY_CREATE_FORM: CreateForm = {
  displayName: '',
  whatsapp: '',
  email: '',
  password: '',
  partnerGroupId: 'group-sedyo-makmur',
  accountStatus: 'active',
};

/**
 * Admin Seller Account Manager.
 * Allows Admin/Super Admin to edit seller profile info (including partner group),
 * suspend, or reactivate seller accounts.
 */
export default function AdminSellersClient() {
  const [rows, setRows] = useState<SellerRow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<SellerRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createForm, setCreateForm] = useState<CreateForm>(EMPTY_CREATE_FORM);
  const [form, setForm] = useState<EditForm>({
    displayName: '',
    whatsapp: '',
    email: '',
    partnerGroupId: 'group-sedyo-makmur',
    accountStatus: 'active',
  });

  async function load() {
    setLoading(true);
    setError('');
    try {
      const r = await fetch('/api/admin/sellers');
      const jr = await r.json();
      if (!r.ok) throw new Error(jr.error || 'Gagal memuat daftar penjual.');
      setRows(jr.sellers || []);
    } catch (e: any) {
      setError(e.message || 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => (r.display_name || '').toLowerCase().includes(q));
  }, [rows, searchQuery]);

  function openCreate() {
    setEditing(null);
    setCreating(true);
    setCreateForm(EMPTY_CREATE_FORM);
    setMessage('');
    setError('');
  }

  async function saveCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const r = await fetch('/api/admin/sellers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal menambahkan akun penjual.');
        return;
      }
      setMessage(j.message || `Akun penjual "${createForm.displayName}" berhasil ditambahkan.`);
      setCreating(false);
      setCreateForm(EMPTY_CREATE_FORM);
      await load();
    } catch {
      setError('Terjadi kesalahan jaringan saat menambahkan akun penjual.');
    } finally {
      setSaving(false);
    }
  }

  function openEdit(r: SellerRow) {
    setCreating(false);
    const isSyntheticEmail = r.email && r.email.endsWith('@seller.banyurejo.local');
    setEditing(r);
    setForm({
      displayName: r.display_name || '',
      whatsapp: r.whatsapp_number || '',
      email: isSyntheticEmail ? '' : r.email || '',
      partnerGroupId: r.partner_group_id || 'group-sedyo-makmur',
      accountStatus: (['active', 'suspended', 'revoked'].includes(r.account_status)
        ? r.account_status
        : 'active') as EditForm['accountStatus'],
    });
    setMessage('');
    setError('');
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const r = await fetch(`/api/admin/sellers/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal memperbarui akun penjual.');
        return;
      }
      setMessage(
        `Akun "${form.displayName}" berhasil diperbarui.${
          j.syncedListingsCount ? ` (${j.syncedListingsCount} kontak listing ikut tersinkron)` : ''
        }`
      );
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function quickStatus(id: string, decision: 'suspend' | 'approve') {
    setError('');
    setMessage('');
    const r = await fetch(`/api/admin/sellers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision }),
    });
    const j = await r.json();
    if (!r.ok) {
      setError(j.error || 'Gagal mengubah status akun.');
      return;
    }
    setMessage('Status akun berhasil diperbarui.');
    await load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="text-sm text-muted">
          Akun penjual langsung aktif saat mendaftar. Admin dapat menambahkan akun baru, mengedit informasi akun, mengubah kelompok ternak, atau menonaktifkan akun.
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={openCreate} className="btn btn-primary !min-h-9 !py-1.5 !px-3.5 text-sm">
            <UserPlus size={15} /> Tambah Penjual
          </button>
          <button type="button" onClick={load} className="btn btn-outline !min-h-9 !py-1 !px-3">
            <RefreshCw size={15} /> Muat ulang
          </button>
        </div>
      </div>

      {/* SEARCH BAR NAMA PENJUAL */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama penjual..."
            aria-label="Cari nama penjual"
            className="input !pl-10 !pr-9 w-full"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X size={15} />
            </button>
          )}
        </div>
        <div className="text-xs text-muted">
          {searchQuery.trim()
            ? `Menampilkan ${filteredRows.length} dari ${rows.length} penjual`
            : `Total ${rows.length} akun penjual`}
        </div>
      </div>

      {message && (
        <div className="notice notice-green flex items-center gap-2">
          <CheckCircle2 size={16} /> {message}
        </div>
      )}
      {error && <div className="notice notice-red">{error}</div>}

      {/* TAMBAH AKUN PENJUAL PANEL */}
      {creating && (
        <form onSubmit={saveCreate} className="card p-6 space-y-4 border-2 border-forest-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="h3 text-forest-900">Tambah Akun Penjual Baru</h2>
              <p className="text-xs text-muted mt-1">
                Akun yang ditambahkan Admin langsung dapat digunakan peternak untuk masuk menggunakan nomor WhatsApp dan kata sandi awal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs"
            >
              <X size={14} /> Tutup
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="field">
              <label className="label">Nama Lengkap *</label>
              <input
                className="input"
                value={createForm.displayName}
                onChange={(e) => setCreateForm((s) => ({ ...s, displayName: e.target.value }))}
                required
                minLength={3}
                placeholder="Contoh: Sutrisno"
              />
            </div>
            <div className="field">
              <label className="label">Nomor WhatsApp Aktif *</label>
              <input
                className="input"
                value={createForm.whatsapp}
                onChange={(e) => setCreateForm((s) => ({ ...s, whatsapp: e.target.value }))}
                required
                placeholder="+628..."
              />
            </div>
            <div className="field">
              <label className="label">Email (Opsional)</label>
              <input
                className="input"
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm((s) => ({ ...s, email: e.target.value }))}
                placeholder="Boleh dikosongkan"
              />
            </div>
            <div className="field">
              <label className="label">Kata Sandi Awal *</label>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={createForm.password}
                onChange={(e) => setCreateForm((s) => ({ ...s, password: e.target.value }))}
                required
                minLength={8}
                placeholder="Minimal 8 karakter"
              />
            </div>
            <div className="field">
              <label className="label">Kelompok Ternak *</label>
              <select
                className="input"
                value={createForm.partnerGroupId}
                onChange={(e) => setCreateForm((s) => ({ ...s, partnerGroupId: e.target.value }))}
              >
                <option value="group-sedyo-makmur">Sedyo Makmur (Nglengsi Wetan)</option>
                <option value="group-sedyo-manunggal">Sedyo Manunggal (Nglengsi Kulon)</option>
              </select>
            </div>
            <div className="field">
              <label className="label">Status Akun</label>
              <select
                className="input"
                value={createForm.accountStatus}
                onChange={(e) =>
                  setCreateForm((s) => ({ ...s, accountStatus: e.target.value as CreateForm['accountStatus'] }))
                }
              >
                <option value="active">Aktif</option>
                <option value="suspended">Nonaktif Sementara (Suspend)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreating(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Menambahkan...' : 'Tambah Akun Penjual'}
            </button>
          </div>
        </form>
      )}

      {/* EDIT AKUN PENJUAL PANEL */}
      {editing && (
        <form onSubmit={saveEdit} className="card p-6 space-y-4 border-2 border-forest-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="h3 text-forest-900">Edit Akun Penjual</h2>
              <p className="text-xs text-muted mt-1">
                Perubahan nama, nomor WhatsApp, dan kelompok ternak otomatis tersinkron ke seluruh listing penjual ini.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs"
            >
              <X size={14} /> Tutup
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="field">
              <label className="label">Nama Lengkap *</label>
              <input
                className="input"
                value={form.displayName}
                onChange={(e) => setForm((s) => ({ ...s, displayName: e.target.value }))}
                required
                minLength={3}
              />
            </div>
            <div className="field">
              <label className="label">Nomor WhatsApp Aktif *</label>
              <input
                className="input"
                value={form.whatsapp}
                onChange={(e) => setForm((s) => ({ ...s, whatsapp: e.target.value }))}
                required
                placeholder="+628..."
              />
            </div>
            <div className="field">
              <label className="label">Email (Opsional)</label>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
                placeholder="Boleh dikosongkan"
              />
            </div>
            <div className="field">
              <label className="label">Kelompok Ternak *</label>
              <select
                className="input"
                value={form.partnerGroupId}
                onChange={(e) => setForm((s) => ({ ...s, partnerGroupId: e.target.value }))}
              >
                <option value="group-sedyo-makmur">Sedyo Makmur (Nglengsi Wetan)</option>
                <option value="group-sedyo-manunggal">Sedyo Manunggal (Nglengsi Kulon)</option>
              </select>
            </div>
          </div>

          <div className="field max-w-xs">
            <label className="label">Status Akun</label>
            <select
              className="input"
              value={form.accountStatus}
              onChange={(e) => setForm((s) => ({ ...s, accountStatus: e.target.value as EditForm['accountStatus'] }))}
            >
              <option value="active">Aktif</option>
              <option value="suspended">Nonaktif Sementara (Suspend)</option>
              <option value="revoked">Dicabut Permanen (Revoke)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Menyimpan...' : 'Simpan Perubahan Akun'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="empty">Memuat data...</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama / Kontak</th>
                <th>Kelompok</th>
                <th>Status</th>
                <th>Tindakan</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="font-extrabold">{r.display_name}</div>
                    <div className="text-xs text-muted">
                      {r.whatsapp_number || '—'}
                      {r.email && !r.email.endsWith('@seller.banyurejo.local') ? ` • ${r.email}` : ''}
                    </div>
                  </td>
                  <td>{r.group_name || 'Belum ditetapkan'}</td>
                  <td>
                    <span className={`pill ${r.account_status === 'active' ? 'pill-green' : 'pill-yellow'}`}>
                      {r.account_status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="btn btn-outline !min-h-8 !py-1 !px-3 !text-xs"
                      >
                        <Pencil size={13} /> Edit Akun
                      </button>
                      {r.account_status === 'active' && (
                        <button
                          type="button"
                          onClick={() => quickStatus(r.id, 'suspend')}
                          className="btn btn-outline !min-h-8 !py-1 !px-3 !text-xs !text-red-700 !border-red-200"
                        >
                          Suspend
                        </button>
                      )}
                      {r.account_status === 'suspended' && (
                        <button
                          type="button"
                          onClick={() => quickStatus(r.id, 'approve')}
                          className="btn btn-primary !min-h-8 !py-1 !px-3 !text-xs"
                        >
                          Aktifkan
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!filteredRows.length && (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-muted">
                    {searchQuery.trim()
                      ? `Tidak ada penjual dengan nama "${searchQuery.trim()}".`
                      : 'Belum ada akun penjual terdaftar.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="notice">
        <ShieldAlert size={16} className="inline mr-2" />
        Seluruh perubahan informasi akun, kelompok ternak, dan status dicatat otomatis pada Log Audit Admin.
      </div>
    </div>
  );
}
