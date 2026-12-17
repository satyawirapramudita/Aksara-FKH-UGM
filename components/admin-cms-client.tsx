'use client';

import { useEffect, useState } from 'react';
import { Save, LockKeyhole, Eye, EyeOff, Code2 } from 'lucide-react';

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
 * Super Admin CMS & Patent Control panel.
 * Allows showing/hiding the 6 public page keys (content editing is strictly
 * read-only here and must be done via hardcode edit in the source codebase).
 */
export default function AdminCmsClient({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [pages, setPages] = useState<CmsVisibilityItem[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [whatsapp, setWhatsapp] = useState('');
  const [professor, setProfessor] = useState('');
  const [tali, setTali] = useState(false);
  const [estrus, setEstrus] = useState(false);
  const [reference, setReference] = useState('');
  const [taliShopee, setTaliShopee] = useState('');
  const [taliTokopedia, setTaliTokopedia] = useState('');
  const [estrusLeadTimeDays, setEstrusLeadTimeDays] = useState('');

  async function load() {
    const r = await fetch('/api/admin/cms');
    const j = await r.json();
    if (r.ok) {
      setPages(Array.isArray(j.pages) ? j.pages : []);
    }
    const s = await fetch('/api/admin/settings');
    const js = await s.json();
    if (s.ok) {
      setWhatsapp(js.publicContactWhatsapp || '');
      setProfessor(js.professorWhatsapp || '');
      setTali(Boolean(js.commercialTali));
      setEstrus(Boolean(js.commercialEstrus));
      setReference(js.approvalReference || '');
      setTaliShopee(js.taliShopeeUrl || '');
      setTaliTokopedia(js.taliTokopediaUrl || '');
      setEstrusLeadTimeDays(js.estrusLeadTimeDays ? String(js.estrusLeadTimeDays) : '');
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
        setStatus(`Status halaman "${pageKey}" diubah menjadi ${nextVisible ? 'Aktif (Tampil)' : 'Dinonaktifkan'}.`);
      }
    } finally {
      setBusyKey(null);
    }
  }

  async function saveSettings() {
    setBusy(true);
    setStatus('');
    const r = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        publicContactWhatsapp: whatsapp,
        professorWhatsapp: professor,
        commercialTali: tali,
        commercialEstrus: estrus,
        approvalReference: reference,
        taliShopeeUrl: taliShopee,
        taliTokopediaUrl: taliTokopedia,
        estrusLeadTimeDays: estrusLeadTimeDays ? Number(estrusLeadTimeDays) : null,
      }),
    });
    const j = await r.json();
    setStatus(r.ok ? 'Pengaturan berhasil disimpan.' : j.error);
    setBusy(false);
  }

  return (
    <div className="space-y-7">
      {status && <div className="notice">{status}</div>}

      {/* SECTION 1: VISIBILITY-ONLY CONTROL FOR 4 MAIN PUBLIC PAGES */}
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
            <b>Mode Read-Only Konten:</b> Pengeditan isi teks/konten pada halaman publik dinonaktifkan dari antarmuka CMS. Untuk mengubah konten, lakukan perubahan langsung pada kode sumber proyek (<b>hardcode edit</b>).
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

      {/* SECTION 2: GLOBAL CONTACTS & PATENT COMMERCIALIZATION */}
      <section className="card p-6">
        <div className="flex items-center gap-2">
          <LockKeyhole className="text-forest-700" />
          <div>
            <div className="eyebrow">KONTAK GLOBAL & KONTROL PATEN</div>
            <h2 className="h3 text-forest-900">Kontak dan status komersialisasi</h2>
          </div>
        </div>
        <p className="text-sm text-muted mt-2">
          Nomor kontak hanya diselesaikan melalui route server. Aktivasi komersial membutuhkan referensi persetujuan tertulis dan hanya dapat dilakukan super-admin.
        </p>
        <div className="grid md:grid-cols-2 gap-4 mt-5">
          <div className="field">
            <label className="label">WhatsApp kontak kelompok (format +62)</label>
            <input className="input" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+628..." />
          </div>
          <div className="field">
            <label className="label">WhatsApp penanggung jawab pre-order (format +62)</label>
            <input className="input" value={professor} onChange={(e) => setProfessor(e.target.value)} placeholder="+628..." />
          </div>
        </div>
        <div className="field mt-4">
          <label className="label">Referensi persetujuan komersialisasi tertulis</label>
          <textarea
            className="input"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Nomor surat / dokumen persetujuan / keterangan otorisasi"
          />
        </div>
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div className="field">
            <label className="label">Estimasi waktu produksi alat deteksi (hari)</label>
            <input
              className="input"
              type="number"
              min="1"
              max="180"
              value={estrusLeadTimeDays}
              onChange={(e) => setEstrusLeadTimeDays(e.target.value)}
              placeholder="Contoh: 14"
            />
          </div>
          <div className="field">
            <label className="label">Tautan Shopee Tali Medis (HTTPS)</label>
            <input
              className="input"
              value={taliShopee}
              onChange={(e) => setTaliShopee(e.target.value)}
              placeholder="https://shopee.co.id/..."
            />
          </div>
          <div className="field">
            <label className="label">Tautan Tokopedia Tali Medis (HTTPS)</label>
            <input
              className="input"
              value={taliTokopedia}
              onChange={(e) => setTaliTokopedia(e.target.value)}
              placeholder="https://tokopedia.com/..."
            />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 mt-5">
          <label className="surface p-4 flex gap-3 items-start">
            <input
              type="checkbox"
              checked={tali}
              disabled={!isSuperAdmin}
              onChange={(e) => setTali(e.target.checked)}
              className="mt-1"
            />
            <span>
              <b className="text-sm">Aktifkan komersialisasi Tali Medis</b>
              <span className="block text-xs text-muted mt-1">
                Hanya setelah izin pemegang KI, produsen, stok, dan kanal jual tervalidasi.
              </span>
            </span>
          </label>
          <label className="surface p-4 flex gap-3 items-start">
            <input
              type="checkbox"
              checked={estrus}
              disabled={!isSuperAdmin}
              onChange={(e) => setEstrus(e.target.checked)}
              className="mt-1"
            />
            <span>
              <b className="text-sm">Aktifkan pre-order alat deteksi estrus &amp; IB</b>
              <span className="block text-xs text-muted mt-1">
                Wajib ada lead time, operator/support, dan kontak resmi.
              </span>
            </span>
          </label>
        </div>
        <button className="btn btn-primary mt-5" disabled={busy || !isSuperAdmin} onClick={saveSettings}>
          <Save size={15} /> Simpan Pengaturan
        </button>
      </section>
    </div>
  );
}
