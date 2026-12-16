'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

/**
 * Seller registration form.
 * WhatsApp number is required; email is optional for sellers.
 * Account activates immediately upon successful registration.
 */
export default function RegisterForm() {
  const [form, setForm] = useState({
    displayName: '',
    whatsapp: '',
    email: '',
    password: '',
    groupSlug: 'sedyo-makmur',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  function set(k: string, v: string) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Pendaftaran gagal.');
        return;
      }
      router.push('/seller/dashboard');
      router.refresh();
    } catch {
      setError('Pendaftaran gagal. Periksa koneksi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card card">
      <h1 className="h2 text-forest-900">Daftar Penjual</h1>
      <p className="text-sm text-muted mt-2">
        Daftar dengan nomor WhatsApp aktif dan langsung mulai mengelola listing ternak (Pedet, Pejantan, Indukan).
      </p>
      <form className="space-y-4 mt-6" onSubmit={submit}>
        <div className="field">
          <label className="label">Nama lengkap *</label>
          <input
            className="input"
            value={form.displayName}
            onChange={(e) => set('displayName', e.target.value)}
            required
            minLength={3}
            placeholder="Contoh: Budi Santoso"
          />
        </div>
        <div className="field">
          <label className="label">Nomor WhatsApp aktif *</label>
          <input
            className="input"
            value={form.whatsapp}
            onChange={(e) => set('whatsapp', e.target.value)}
            placeholder="+628..."
            required
          />
          <span className="text-xs text-muted">Digunakan untuk login dan kontak pembeli ternak.</span>
        </div>
        <div className="field">
          <label className="label">Email (opsional)</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="Boleh dikosongkan jika tidak memiliki email"
          />
        </div>
        <div className="field">
          <label className="label">Kata sandi *</label>
          <input
            className="input"
            type="password"
            minLength={8}
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            required
          />
          <span className="text-xs text-muted">Minimal 8 karakter.</span>
        </div>
        <div className="field">
          <label className="label">Kelompok ternak *</label>
          <select className="input" value={form.groupSlug} onChange={(e) => set('groupSlug', e.target.value)}>
            <option value="sedyo-makmur">Sedyo Makmur</option>
            <option value="sedyo-manunggal">Sedyo Manunggal</option>
          </select>
        </div>
        {error && <div className="notice notice-red">{error}</div>}
        <button className="btn btn-primary w-full" disabled={busy}>
          {busy ? 'Mendaftarkan...' : 'Daftar & Masuk Portal'}
        </button>
      </form>
      <div className="text-sm text-center text-muted mt-6">
        Sudah punya akun?{' '}
        <Link href="/auth/login" className="font-extrabold text-forest-700">
          Masuk
        </Link>
      </div>
    </div>
  );
}
