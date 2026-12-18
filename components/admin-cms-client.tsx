'use client';

import { useEffect, useState } from 'react';
import { LockKeyhole, Eye, EyeOff, Code2 } from 'lucide-react';

type CmsVisibilityItem = {
  page_key: string;
  title_id: string;
  is_visible: number;
  locked?: boolean;
  updated_at?: string;
};

const PAGE_DESCRIPTIONS: Record<string, string> = {
  home: 'Jika dinonaktifkan, halaman utama (/id) otomatis menampilkan versi Empty State.',
  partners: 'Jika dinonaktifkan, akses halaman Kolaborator diblokir & menu disembunyikan dari header dan hamburger.',
  activities: 'Jika dinonaktifkan, akses halaman Kegiatan diblokir & menu disembunyikan dari header dan hamburger.',
  products: 'Halaman katalog utama — selalu aktif dan tidak dapat dinonaktifkan.',
};

/**
 * Super Admin CMS Visibility Control panel.
 * Exclusively manages visibility (show/hide) for the 4 main public pages
 * (Home, Kolaborator, Kegiatan, Produk). Contact info for non-cattle products
 * is managed directly per product in Kelola Produk.
 */
export default function AdminCmsClient({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [pages, setPages] = useState<CmsVisibilityItem[]>([]);
  const [status, setStatus] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  async function load() {
    const r = await fetch('/api/admin/cms');
    const j = await r.json();
    if (r.ok) {
      setPages(Array.isArray(j.pages) ? j.pages : []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function togglePageVisibility(pageKey: string, nextVisible: boolean) {
    if (pageKey === 'products') return;
    setBusyKey(pageKey);
    setStatus('');
    try {
      const r = await fetch('/api/admin/cms', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageKey, isVisible: nextVisible }),
      });
      const j = await r.json();
      if (!r.ok) {
        setStatus(j.error || 'Gagal memperbarui visibilitas halaman.');
      } else {
        setPages((prev) =>
          prev.map((item) =>
            item.page_key === pageKey ? { ...item, is_visible: nextVisible ? 1 : 0 } : item
          )
        );
        setStatus(
          `Status halaman "${pageKey}" diubah menjadi ${nextVisible ? 'Aktif (Tampil)' : 'Dinonaktifkan'}.`
        );
      }
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-6">
      {status && <div className="notice">{status}</div>}

      <section className="card p-6 space-y-5">
        <div>
          <div className="eyebrow">KONTROL VISIBILITAS HALAMAN (SUPER ADMIN)</div>
          <h2 className="h3 text-forest-900 mt-2">Tampilkan / Sembunyikan 4 Halaman Publik Utama</h2>
          <p className="text-sm text-muted mt-2">
            Super Admin dapat menonaktifkan atau mengaktifkan kembali halaman <b>Home</b>, <b>Kolaborator</b>, dan{' '}
            <b>Kegiatan</b> secara instan. Halaman <b>Produk</b> selalu aktif.
          </p>
        </div>

        <div className="notice flex items-start gap-3 text-xs">
          <Code2 size={18} className="shrink-0 mt-0.5 text-forest-700" />
          <span>
            <b>Mode Read-Only Konten:</b> Pengeditan isi teks/konten pada halaman publik dinonaktifkan dari antarmuka
            CMS. Untuk mengubah konten, lakukan perubahan langsung pada kode sumber proyek (<b>hardcode edit</b>).
          </span>
        </div>

        <div className="grid gap-3">
          {pages.map((p) => {
            const isLocked = Boolean(p.locked || p.page_key === 'products');
            const visible = isLocked || p.is_visible !== 0;
            const isRowBusy = busyKey === p.page_key;
            return (
              <div
                key={p.page_key}
                className="surface p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-forest-900">{p.title_id}</span>
                    <span className={`pill ${visible ? 'pill-green' : 'pill-gray'}`}>
                      {visible ? 'Tampil' : 'Dinonaktifkan'}
                    </span>
                    {isLocked && (
                      <span className="pill pill-yellow inline-flex items-center gap-1">
                        <LockKeyhole size={11} /> Selalu Aktif
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-muted mt-1">
                    {PAGE_DESCRIPTIONS[p.page_key] || `Key: ${p.page_key}`}
                  </div>
                </div>

                {isLocked ? (
                  <button
                    type="button"
                    disabled
                    className="btn btn-outline !min-h-[38px] !py-1.5 !px-4 text-xs opacity-60 cursor-not-allowed"
                  >
                    <LockKeyhole size={13} /> Tidak Dapat Dinonaktifkan
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isRowBusy || !isSuperAdmin}
                    onClick={() => togglePageVisibility(p.page_key, !visible)}
                    className={`btn !min-h-[38px] !py-1.5 !px-4 text-xs ${
                      visible ? 'btn-outline' : 'btn-primary'
                    }`}
                  >
                    {isRowBusy ? (
                      'Memperbarui...'
                    ) : visible ? (
                      <>
                        <EyeOff size={14} /> Sembunyikan
                      </>
                    ) : (
                      <>
                        <Eye size={14} /> Tampilkan
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
