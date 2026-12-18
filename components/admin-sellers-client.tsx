'use client';

import { useEffect, useMemo, useState, FormEvent } from 'react';
import { RefreshCw, Pencil, ShieldAlert, ShieldCheck, X, CheckCircle2, Search, UserPlus, Trash2, Eye, EyeOff } from 'lucide-react';
import { cachedFetchJson, invalidateClientCache } from '@/lib/client-cache';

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
  newPassword: string;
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

type AdminRow = {
  id: string;
  display_name: string;
  email: string;
  whatsapp_number: string | null;
  role: 'admin' | 'super_admin';
  account_status: string;
};

type CreateAdminForm = {
  displayName: string;
  email: string;
  whatsapp: string;
  password: string;
  accountStatus: 'active' | 'suspended';
};

const EMPTY_CREATE_ADMIN_FORM: CreateAdminForm = {
  displayName: '',
  email: '',
  whatsapp: '',
  password: '',
  accountStatus: 'active',
};

/**
 * Admin / Super Admin Account Manager.
 * - Admin: create, edit, change group, suspend/reactivate seller accounts.
 * - Super Admin: additionally create and manage Admin accounts.
 */
export default function AdminSellersClient({ isSuperAdmin = false }: { isSuperAdmin?: boolean }) {
  const [rows, setRows] = useState<SellerRow[]>([]);
  const [adminRows, setAdminRows] = useState<AdminRow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<SellerRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SellerRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [creating, setCreating] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyAdminId, setBusyAdminId] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState<CreateForm>(EMPTY_CREATE_FORM);
  const [createAdminForm, setCreateAdminForm] = useState<CreateAdminForm>(EMPTY_CREATE_ADMIN_FORM);
  const [form, setForm] = useState<EditForm>({
    displayName: '',
    whatsapp: '',
    email: '',
    partnerGroupId: 'group-sedyo-makmur',
    accountStatus: 'active',
    newPassword: '',
  });

  async function load(force = false) {
    setLoading(true);
    setError('');
    try {
      const [jr, jra] = await Promise.all([
        cachedFetchJson('/api/admin/sellers', { force }),
        isSuperAdmin ? cachedFetchJson('/api/admin/admins', { force }) : Promise.resolve(null),
      ]);
      setRows(jr.sellers || []);
      if (jra) {
        setAdminRows(jra.admins || []);
      }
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
    setCreatingAdmin(false);
    setCreating(true);
    setCreateForm(EMPTY_CREATE_FORM);
    setMessage('');
    setError('');
  }

  function openCreateAdmin() {
    setEditing(null);
    setCreating(false);
    setCreatingAdmin(true);
    setCreateAdminForm(EMPTY_CREATE_ADMIN_FORM);
    setMessage('');
    setError('');
  }

  async function saveCreateAdmin(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const r = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createAdminForm),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal membuat akun admin baru.');
        return;
      }
      if (j.admin) {
        setAdminRows((prev) => [j.admin, ...prev]);
      }
      setMessage(j.message || `Akun Admin "${createAdminForm.displayName}" berhasil dibuat.`);
      setCreatingAdmin(false);
      setCreateAdminForm(EMPTY_CREATE_ADMIN_FORM);
    } catch {
      setError('Terjadi kesalahan jaringan saat membuat akun admin.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleAdminStatus(admin: AdminRow) {
    setBusyAdminId(admin.id);
    setError('');
    setMessage('');
    try {
      const nextStatus = admin.account_status === 'active' ? 'suspended' : 'active';
      const r = await fetch(`/api/admin/admins/${admin.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountStatus: nextStatus }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal mengubah status akun admin.');
        return;
      }
      setAdminRows((prev) =>
        prev.map((item) => (item.id === admin.id ? { ...item, account_status: nextStatus } : item))
      );
      setMessage(
        `Status akun Admin "${admin.display_name}" diubah menjadi ${
          nextStatus === 'active' ? 'Aktif' : 'Nonaktif (Suspended)'
        }.`
      );
    } finally {
      setBusyAdminId(null);
    }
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
      invalidateClientCache('/api/admin/sellers');
      await load(true);
    } catch {
      setError('Terjadi kesalahan jaringan saat menambahkan akun penjual.');
    } finally {
      setSaving(false);
    }
  }

  function openEdit(r: SellerRow) {
    setCreating(false);
    setCreatingAdmin(false);
    setShowEditPassword(false);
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
      newPassword: '',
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
      const extras: string[] = [];
      if (j.passwordReset) extras.push('kata sandi diperbarui');
      if (j.syncedListingsCount) extras.push(`${j.syncedListingsCount} kontak listing tersinkron`);
      setMessage(
        `Akun "${form.displayName}" berhasil diperbarui.${extras.length ? ` (${extras.join(', ')})` : ''}`
      );
      setEditing(null);
      invalidateClientCache('/api/admin/sellers');
      await load(true);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDeleteSeller() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setMessage('');
    try {
      const r = await fetch(`/api/admin/sellers/${deleteTarget.id}`, { method: 'DELETE' });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal menghapus akun penjual.');
        return;
      }
      const removedId = deleteTarget.id;
      const removedName = deleteTarget.display_name;
      setRows((prev) => prev.filter((item) => item.id !== removedId));
      invalidateClientCache('/api/admin/sellers');
      setDeleteTarget(null);
      if (editing?.id === removedId) setEditing(null);
      setMessage(j.message || `Akun penjual "${removedName}" berhasil dihapus.`);
    } catch {
      setError('Terjadi kesalahan jaringan saat menghapus akun penjual.');
    } finally {
      setDeleting(false);
    }
  }

  async function quickStatus(id: string, decision: 'suspend' | 'approve' | 'reject') {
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
    const nextStatus =
      decision === 'approve' ? 'active' : decision === 'reject' ? 'rejected' : 'suspended';
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, account_status: nextStatus } : row))
    );
    setMessage(
      decision === 'approve'
        ? 'Akun penjual berhasil disetujui dan diaktifkan.'
        : decision === 'reject'
        ? 'Pendaftaran akun penjual ditolak.'
        : 'Akun penjual berhasil disuspend.'
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="text-sm text-muted">
          Pendaftaran mandiri peternak memerlukan persetujuan Admin/Super Admin sebelum aktif. Admin juga dapat menambahkan akun langsung, mengedit informasi, mengubah kelompok ternak, atau menonaktifkan akun.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={openCreate} className="btn btn-primary !min-h-9 !py-1.5 !px-3.5 text-sm">
            <UserPlus size={15} /> Tambah Penjual
          </button>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={openCreateAdmin}
              className="btn btn-yellow !min-h-9 !py-1.5 !px-3.5 text-sm"
            >
              <ShieldCheck size={15} /> Tambah Admin
            </button>
          )}
          <button type="button" onClick={() => load(true)} className="btn btn-outline !min-h-9 !py-1 !px-3">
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

      {/* TAMBAH AKUN ADMIN BARU PANEL (KHUSUS SUPER ADMIN) */}
      {isSuperAdmin && creatingAdmin && (
        <form onSubmit={saveCreateAdmin} className="card p-6 space-y-4 border-2 border-forest-900">
          <div className="flex items-center justify-between">
            <div>
              <div className="eyebrow">OTORISASI KHUSUS SUPER ADMIN</div>
              <h2 className="h3 text-forest-900 mt-1">Tambah Akun Admin Baru</h2>
              <p className="text-xs text-muted mt-1">
                Akun Admin baru dapat mengelola produk, akun penjual, dan analitik, serta dapat dipilih sebagai kontak produk sapi (tanpa akses CMS Visibilitas &amp; Artikel Kegiatan).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatingAdmin(false)}
              className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs"
            >
              <X size={14} /> Tutup
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="field">
              <label className="label">Nama Lengkap Admin *</label>
              <input
                className="input"
                value={createAdminForm.displayName}
                onChange={(e) => setCreateAdminForm((s) => ({ ...s, displayName: e.target.value }))}
                required
                minLength={3}
                placeholder="Contoh: drh. Rina Kusuma"
              />
            </div>
            <div className="field">
              <label className="label">Email Login Admin *</label>
              <input
                className="input"
                type="email"
                value={createAdminForm.email}
                onChange={(e) => setCreateAdminForm((s) => ({ ...s, email: e.target.value }))}
                required
                placeholder="admin.baru@ugm.ac.id"
              />
            </div>
            <div className="field">
              <label className="label">Nomor WhatsApp Aktif *</label>
              <input
                className="input"
                value={createAdminForm.whatsapp}
                onChange={(e) => setCreateAdminForm((s) => ({ ...s, whatsapp: e.target.value }))}
                required
                placeholder="+628..."
              />
            </div>
            <div className="field">
              <label className="label">Kata Sandi Awal *</label>
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={createAdminForm.password}
                onChange={(e) => setCreateAdminForm((s) => ({ ...s, password: e.target.value }))}
                required
                minLength={8}
                placeholder="Minimal 8 karakter"
              />
            </div>
            <div className="field">
              <label className="label">Status Akun</label>
              <select
                className="input"
                value={createAdminForm.accountStatus}
                onChange={(e) =>
                  setCreateAdminForm((s) => ({
                    ...s,
                    accountStatus: e.target.value as CreateAdminForm['accountStatus'],
                  }))
                }
              >
                <option value="active">Aktif</option>
                <option value="suspended">Nonaktif Sementara (Suspend)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreatingAdmin(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Membuat Akun...' : 'Buat Akun Admin'}
            </button>
          </div>
        </form>
      )}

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

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="field">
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

            <div className="field">
              <label className="label">Ganti Kata Sandi Akun (Opsional)</label>
              <div className="relative">
                <input
                  className="input !pr-11"
                  type={showEditPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  value={form.newPassword}
                  onChange={(e) => setForm((s) => ({ ...s, newPassword: e.target.value }))}
                  placeholder="Kosongkan jika tidak mengubah sandi"
                />
                <button
                  type="button"
                  aria-label="Tampilkan kata sandi baru"
                  onClick={() => setShowEditPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                >
                  {showEditPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span className="text-[11px] text-muted">Isi minimal 8 karakter untuk mereset kata sandi penjual.</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-line">
            <button
              type="button"
              onClick={() => setDeleteTarget(editing)}
              className="btn btn-danger !min-h-[40px] !py-1.5 !px-4 text-xs"
            >
              <Trash2 size={14} /> Hapus Akun Penjual
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn btn-outline">
                Batal
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? 'Menyimpan...' : 'Simpan Perubahan Akun'}
              </button>
            </div>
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
                    <span
                      className={`pill ${
                        r.account_status === 'active'
                          ? 'pill-green'
                          : r.account_status === 'pending'
                          ? 'pill-yellow'
                          : r.account_status === 'rejected'
                          ? 'pill-red'
                          : 'pill-gray'
                      }`}
                    >
                      {r.account_status === 'pending'
                        ? 'Menunggu Persetujuan'
                        : r.account_status === 'active'
                        ? 'Aktif'
                        : r.account_status === 'rejected'
                        ? 'Ditolak'
                        : r.account_status === 'suspended'
                        ? 'Disuspend'
                        : r.account_status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2 flex-wrap">
                      {r.account_status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => quickStatus(r.id, 'approve')}
                            className="btn btn-primary !min-h-8 !py-1 !px-3 !text-xs"
                          >
                            Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() => quickStatus(r.id, 'reject')}
                            className="btn btn-outline !min-h-8 !py-1 !px-3 !text-xs !text-red-700 !border-red-200"
                          >
                            Tolak
                          </button>
                        </>
                      )}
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
                      {(r.account_status === 'suspended' || r.account_status === 'rejected') && (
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

      {/* DAFTAR AKUN ADMIN (KHUSUS SUPER ADMIN) */}
      {isSuperAdmin && !loading && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="eyebrow">KHUSUS SUPER ADMIN</div>
              <h2 className="h3 text-forest-900 mt-0.5">Daftar Akun Admin ({adminRows.length})</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nama / Kontak</th>
                  <th>Peran</th>
                  <th>Status</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {adminRows.map((a) => {
                  const isSA = a.role === 'super_admin';
                  return (
                    <tr key={a.id}>
                      <td>
                        <div className="font-extrabold">{a.display_name}</div>
                        <div className="text-xs text-muted">
                          {a.email}
                          {a.whatsapp_number ? ` • ${a.whatsapp_number}` : ''}
                        </div>
                      </td>
                      <td>
                        <span className={`pill ${isSA ? 'pill-yellow' : 'pill-green'}`}>
                          {isSA ? 'Super Admin' : 'Admin'}
                        </span>
                      </td>
                      <td>
                        <span className={`pill ${a.account_status === 'active' ? 'pill-green' : 'pill-gray'}`}>
                          {a.account_status}
                        </span>
                      </td>
                      <td>
                        {isSA ? (
                          <span className="text-xs text-muted">Terkunci</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyAdminId === a.id}
                            onClick={() => toggleAdminStatus(a)}
                            className={`btn !min-h-8 !py-1 !px-3 !text-xs ${
                              a.account_status === 'active'
                                ? 'btn-outline !text-red-700 !border-red-200'
                                : 'btn-primary'
                            }`}
                          >
                            {busyAdminId === a.id
                              ? 'Memperbarui...'
                              : a.account_status === 'active'
                              ? 'Suspend'
                              : 'Aktifkan'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="notice">
        <ShieldAlert size={16} className="inline mr-2" />
        Seluruh perubahan informasi akun, kelompok ternak, kata sandi, dan penghapusan akun dicatat otomatis pada Log Audit Admin.
      </div>

      {/* KONFIRMASI HAPUS AKUN PENJUAL */}
      {deleteTarget && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="font-extrabold text-lg text-red-700">Hapus Akun Penjual?</div>
            <p className="text-sm text-muted mt-3">
              Yakin ingin menghapus akun <b>{deleteTarget.display_name}</b> ({deleteTarget.whatsapp_number || '—'})
              secara permanen? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                className="btn btn-outline flex-1"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn !bg-red-700 !text-white flex-1"
                disabled={deleting}
                onClick={confirmDeleteSeller}
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus Akun'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
