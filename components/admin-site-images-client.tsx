'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FolderOpen,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  UploadCloud,
} from 'lucide-react';

type SlotMeta = {
  key: string;
  page: string;
  label: string;
  ratio: string;
  aspectClass: string;
  hint: string;
};

/**
 * Super Admin Visual Site Images Manager (/admin/images).
 * Lets Super Admin visually verify every non-product/static image slot across
 * all public pages and assign images by pasting a local Windows/POSIX path,
 * selecting an existing file in `public/images/aksara/`, or uploading directly.
 */
export default function AdminSiteImagesClient() {
  const [slots, setSlots] = useState<SlotMeta[]>([]);
  const [images, setImages] = useState<Record<string, string>>({});
  const [availableFiles, setAvailableFiles] = useState<string[]>([]);
  const [localPathEnabled, setLocalPathEnabled] = useState(true);
  const [draftPaths, setDraftPaths] = useState<Record<string, string>>({});
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [busySlot, setBusySlot] = useState<string | null>(null);
  const [savedSlot, setSavedSlot] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const r = await fetch('/api/admin/site-images');
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal memuat konfigurasi gambar.');
      setSlots(j.slots || []);
      setImages(j.images || {});
      setDraftPaths(j.images || {});
      setAvailableFiles(j.availableFiles || []);
      setLocalPathEnabled(Boolean(j.localPathEnabled));
    } catch (e: any) {
      setError(e?.message || 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const pageGroups = useMemo(() => {
    const unique = Array.from(new Set(slots.map((s) => s.page)));
    return unique;
  }, [slots]);

  const visibleSlots = useMemo(() => {
    if (pageFilter === 'all') return slots;
    return slots.filter((s) => s.page === pageFilter);
  }, [slots, pageFilter]);

  async function applyPath(slotKey: string, sourcePath: string) {
    const trimmed = sourcePath.trim();
    if (!trimmed) {
      setError('Masukkan path file gambar terlebih dahulu.');
      return;
    }
    setBusySlot(slotKey);
    setError('');
    setNotice('');
    try {
      const r = await fetch('/api/admin/site-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotKey, sourcePath: trimmed }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal memperbarui gambar.');
      setImages(j.images || {});
      setDraftPaths((prev) => ({ ...prev, [slotKey]: j.imageUrl }));
      if (Array.isArray(j.availableFiles)) setAvailableFiles(j.availableFiles);
      setSavedSlot(slotKey);
      setNotice(`Gambar untuk "${slotKey}" berhasil diperbarui & dioptimasi (${j.imageUrl}).`);
      setTimeout(() => setSavedSlot((cur) => (cur === slotKey ? null : cur)), 2500);
    } catch (e: any) {
      setError(e?.message || 'Gagal menerapkan gambar.');
    } finally {
      setBusySlot(null);
    }
  }

  async function uploadFile(slotKey: string, file: File | null) {
    if (!file) return;
    setBusySlot(slotKey);
    setError('');
    setNotice('');
    try {
      const fd = new FormData();
      fd.append('slotKey', slotKey);
      fd.append('file', file);
      const r = await fetch('/api/admin/site-images', {
        method: 'POST',
        body: fd,
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Gagal mengunggah gambar.');
      setImages(j.images || {});
      setDraftPaths((prev) => ({ ...prev, [slotKey]: j.imageUrl }));
      if (Array.isArray(j.availableFiles)) setAvailableFiles(j.availableFiles);
      setSavedSlot(slotKey);
      setNotice(`Foto untuk "${slotKey}" berhasil diunggah & dioptimasi (${j.imageUrl}).`);
      setTimeout(() => setSavedSlot((cur) => (cur === slotKey ? null : cur)), 2500);
    } catch (e: any) {
      setError(e?.message || 'Gagal mengunggah gambar.');
    } finally {
      setBusySlot(null);
    }
  }

  if (loading) {
    return <div className="empty">Memuat daftar slot gambar website...</div>;
  }

  return (
    <div className="space-y-5">
      {/* Info banner */}
      <div className="notice notice-green flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs sm:text-sm">
          <b>Siap Deploy:</b> Setiap perubahan otomatis mengoptimasi gambar (maks. 1440px, JPEG 80%) ke{' '}
          <code>public/images/aksara/</code> dan menyimpan pemetaannya ke <code>lib/site-images.json</code>.
          {localPathEnabled && (
            <span className="block mt-0.5 text-forest-800/85">
              Tip: Klik kanan foto di Windows Explorer → <b>Copy as path</b>, lalu tempel langsung pada kolom direktori di bawah.
            </span>
          )}
        </div>
        <button type="button" onClick={load} className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs shrink-0">
          <RefreshCw size={14} /> Muat Ulang
        </button>
      </div>

      {notice && (
        <div className="notice notice-green flex items-center gap-2 text-xs sm:text-sm">
          <CheckCircle2 size={16} className="shrink-0" /> {notice}
        </div>
      )}
      {error && <div className="notice notice-red text-xs sm:text-sm">{error}</div>}

      {/* Page filter pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setPageFilter('all')}
          className={`pill px-3.5 py-1.5 text-xs ${
            pageFilter === 'all' ? 'bg-forest-900 text-white' : 'bg-white border border-line text-muted'
          }`}
        >
          Semua ({slots.length})
        </button>
        {pageGroups.map((pg) => (
          <button
            key={pg}
            type="button"
            onClick={() => setPageFilter(pg)}
            className={`pill px-3.5 py-1.5 text-xs ${
              pageFilter === pg ? 'bg-forest-900 text-white' : 'bg-white border border-line text-muted'
            }`}
          >
            {pg}
          </button>
        ))}
      </div>

      {/* Visual Slot Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {visibleSlots.map((slot) => {
          const currentUrl = images[slot.key] || '';
          const draft = draftPaths[slot.key] ?? currentUrl;
          const isBusy = busySlot === slot.key;
          const isSaved = savedSlot === slot.key;

          return (
            <article key={slot.key} className="card overflow-hidden flex flex-col bg-white">
              {/* Live Aspect-Ratio Visual Preview */}
              <div className={`relative w-full ${slot.aspectClass} bg-ivory border-b border-line overflow-hidden`}>
                {currentUrl ? (
                  <img
                    src={currentUrl}
                    alt={slot.label}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full grid place-items-center text-muted">
                    <ImageIcon size={28} />
                  </div>
                )}

                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                  <span className="pill bg-forest-950/80 text-white backdrop-blur-sm !text-[10px]">
                    {slot.page}
                  </span>
                  <span className="pill bg-white/90 text-forest-900 backdrop-blur-sm !text-[10px]">
                    Rasio {slot.ratio}
                  </span>
                </div>

                {isBusy && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-[1.5px] flex items-center justify-center gap-2 text-xs font-extrabold text-forest-900">
                    <Loader2 size={16} className="animate-spin" /> Mengoptimasi &amp; menerapkan...
                  </div>
                )}

                {isSaved && !isBusy && (
                  <div className="absolute bottom-2.5 right-2.5 pill bg-forest-800 text-white inline-flex items-center gap-1 shadow">
                    <CheckCircle2 size={12} /> Tersimpan
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-forest-900 text-sm sm:text-base">{slot.label}</h3>
                    <code className="text-[10px] bg-ivory border border-line px-1.5 py-0.5 rounded text-muted shrink-0">
                      {slot.key}
                    </code>
                  </div>
                  <p className="text-xs text-muted mt-1">{slot.hint}</p>
                </div>

                {/* Directory / Path Input */}
                <div className="space-y-2 pt-1">
                  <label className="label text-[11px]">
                    {localPathEnabled
                      ? 'Path Direktori Lokal (Windows) atau Path /images/...'
                      : 'Path /images/aksara/...'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={draft}
                      disabled={isBusy}
                      onChange={(e) => setDraftPaths((prev) => ({ ...prev, [slot.key]: e.target.value }))}
                      placeholder={
                        localPathEnabled
                          ? 'C:\\Users\\...\\foto.jpg atau /images/aksara/...'
                          : '/images/aksara/...'
                      }
                      className="input !py-2 text-xs flex-1 min-w-0 font-mono"
                    />
                    <button
                      type="button"
                      disabled={isBusy || !draft.trim()}
                      onClick={() => applyPath(slot.key, draft)}
                      className="btn btn-primary !min-h-[36px] !py-1.5 !px-3.5 text-xs shrink-0"
                    >
                      Terapkan
                    </button>
                  </div>

                  {/* Quick Upload + Existing Collection Picker */}
                  <div className="grid sm:grid-cols-2 gap-2 pt-1">
                    <label className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs cursor-pointer">
                      <UploadCloud size={14} /> Unggah File
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isBusy}
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          e.target.value = '';
                          uploadFile(slot.key, f);
                        }}
                      />
                    </label>

                    <div className="relative">
                      <FolderOpen
                        size={13}
                        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
                      />
                      <select
                        aria-label={`Pilih gambar tersimpan untuk ${slot.label}`}
                        disabled={isBusy}
                        value={availableFiles.includes(currentUrl) ? currentUrl : ''}
                        onChange={(e) => {
                          if (e.target.value) applyPath(slot.key, e.target.value);
                        }}
                        className="input !pl-8 !py-1.5 !min-h-[36px] text-xs"
                      >
                        <option value="">Pilih dari aset...</option>
                        {availableFiles.map((f) => (
                          <option key={f} value={f}>
                            {f.replace('/images/aksara/', '')}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
