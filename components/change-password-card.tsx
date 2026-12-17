'use client';

import { FormEvent, useState } from 'react';
import { LockKeyhole, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

/**
 * Reusable Change Password card for Seller, Admin, and Super Admin portals.
 */
export default function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 8) {
      setError('Kata sandi baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setBusy(true);
    try {
      const r = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      const j = await r.json();
      if (!r.ok) {
        setError(j.error || 'Gagal mengubah kata sandi.');
        return;
      }
      setSuccess(j.message || 'Kata sandi berhasil diperbarui.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="icon-tile">
          <LockKeyhole size={19} />
        </div>
        <div>
          <h2 className="h3 text-forest-900">Ubah Kata Sandi</h2>
          <p className="text-xs text-muted mt-0.5">
            Gunakan kata sandi yang kuat minimal 8 karakter untuk menjaga keamanan akun Anda.
          </p>
        </div>
      </div>

      <div className="space-y-3.5 pt-1">
        <div className="field">
          <label className="label">Kata Sandi Saat Ini *</label>
          <div className="relative">
            <input
              className="input !pr-11"
              type={showCurrent ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan kata sandi saat ini"
            />
            <button
              type="button"
              aria-label="Tampilkan kata sandi saat ini"
              onClick={() => setShowCurrent((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            >
              {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3.5">
          <div className="field">
            <label className="label">Kata Sandi Baru *</label>
            <div className="relative">
              <input
                className="input !pr-11"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
              />
              <button
                type="button"
                aria-label="Tampilkan kata sandi baru"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              >
                {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="field">
            <label className="label">Konfirmasi Kata Sandi Baru *</label>
            <input
              className="input"
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
            />
          </div>
        </div>
      </div>

      {error && <div className="notice notice-red">{error}</div>}
      {success && (
        <div className="notice notice-green flex items-center gap-2">
          <CheckCircle2 size={16} /> {success}
        </div>
      )}

      <div className="pt-1">
        <button type="submit" disabled={busy} className="btn btn-primary">
          {busy ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
        </button>
      </div>
    </form>
  );
}
