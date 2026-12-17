'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  PlusCircle,
  Pencil,
  Trash2,
  CalendarDays,
  UploadCloud,
  X,
  CheckCircle2,
  Images,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

type ActivityItem = {
  id: string;
  slug: string;
  title_id: string;
  summary_id: string;
  body_id: string;
  image_url: string | null;
  image_caption?: string | null;
  gallery_urls_json?: string | null;
  is_published: number;
  created_at: string;
};

type FormState = {
  titleId: string;
  imageUrl: string;
  imageCaption: string;
  summaryId: string;
  bodyId: string;
  galleryUrls: string[];
  isPublished: boolean;
};

const emptyForm: FormState = {
  titleId: '',
  imageUrl: '',
  imageCaption: '',
  summaryId: '',
  bodyId: '',
  galleryUrls: [],
  isPublished: true,
};

function parseGallery(raw?: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.length > 0) : [];
  } catch {
    return [];
  }
}

/**
 * Super Admin CRUD manager for Kegiatan (Activities) articles.
 * Form fields match 1:1 with the editable sections of the Article Detail page:
 * 1. Judul Artikel
 * 2. Foto Dokumentasi Utama & Caption
 * 3. Ringkasan Kegiatan (Kotak Sorotan)
 * 4. Isi Narasi Artikel
 * 5. Galeri Foto Dokumentasi (maks. 6 foto)
 * 6. Status Publikasi (Terbit / Draft)
 */
export default function AdminActivitiesClient() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/activities');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memuat artikel kegiatan.');
      setActivities(Array.isArray(json.activities) ? json.activities : []);
    } catch (e: any) {
      setError(e.message || 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
    setNotice('');
  }

  function openEdit(item: ActivityItem) {
    setEditingId(item.id);
    setForm({
      titleId: item.title_id || '',
      imageUrl: item.image_url || '',
      imageCaption: item.image_caption || '',
      summaryId: item.summary_id || '',
      bodyId: item.body_id || '',
      galleryUrls: parseGallery(item.gallery_urls_json),
      isPublished: Boolean(item.is_published),
    });
    setShowForm(true);
    setError('');
    setNotice('');
  }

  async function uploadSingleFile(file: File): Promise<string> {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/uploads', { method: 'POST', body: fd });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Upload gambar gagal.');
    return json.url;
  }

  async function handleUploadHero(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadSingleFile(file);
      setForm((s) => ({ ...s, imageUrl: url }));
    } catch (e: any) {
      setError(e.message || 'Upload foto utama gagal.');
    } finally {
      setUploading(false);
    }
  }

  async function handleUploadGallery(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, 6 - form.galleryUrls.length);
    if (remaining === 0) {
      setError('Maksimal 6 foto pada Galeri Dokumentasi.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, remaining)) {
        uploaded.push(await uploadSingleFile(file));
      }
      setForm((s) => ({ ...s, galleryUrls: [...s.galleryUrls, ...uploaded] }));
    } catch (e: any) {
      setError(e.message || 'Upload foto galeri gagal.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        titleId: form.titleId,
        imageUrl: form.imageUrl || null,
        imageCaption: form.imageCaption || '',
        summaryId: form.summaryId,
        bodyId: form.bodyId,
        galleryUrls: form.galleryUrls,
        isPublished: form.isPublished,
      };
      const url = editingId ? `/api/admin/activities/${editingId}` : '/api/admin/activities';
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan artikel.');
      setNotice(editingId ? 'Artikel kegiatan berhasil diperbarui.' : 'Artikel kegiatan baru berhasil ditambahkan.');
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      await load();
    } catch (e: any) {
      setError(e.message || 'Gagal menyimpan artikel.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleVisibility(item: ActivityItem) {
    setTogglingId(item.id);
    setError('');
    setNotice('');
    try {
      const nextPublished = !item.is_published;
      const res = await fetch(`/api/admin/activities/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: nextPublished }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mengubah visibilitas artikel.');
      setActivities((prev) =>
        prev.map((a) => (a.id === item.id ? { ...a, is_published: json.is_published } : a))
      );
      setNotice(
        nextPublished
          ? `Artikel "${item.title_id}" kembali ditampilkan di halaman Kegiatan publik.`
          : `Artikel "${item.title_id}" disembunyikan dari halaman Kegiatan publik.`
      );
    } catch (e: any) {
      setError(e.message || 'Gagal mengubah visibilitas artikel.');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete(item: ActivityItem) {
    const confirmed = window.confirm(
      `Hapus artikel "${item.title_id}" secara permanen? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/admin/activities/${item.id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus artikel.');
      setActivities((prev) => prev.filter((a) => a.id !== item.id));
      setNotice(`Artikel "${item.title_id}" berhasil dihapus.`);
    } catch (e: any) {
      setError(e.message || 'Gagal menghapus artikel.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm text-muted">
          Total <b>{activities.length}</b> artikel dokumentasi kegiatan terdaftar.
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <PlusCircle size={17} /> Tambah Artikel Kegiatan
        </button>
      </div>

      {notice && (
        <div className="notice notice-green flex items-center gap-2">
          <CheckCircle2 size={16} /> {notice}
        </div>
      )}
      {error && <div className="notice notice-red">{error}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-5 border-2 border-forest-900">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="h3 text-forest-900">
                {editingId ? 'Edit Artikel Kegiatan' : 'Tambah Artikel Kegiatan Baru'}
              </h2>
              <p className="text-xs text-muted mt-1">
                Kolom isian mengikuti langsung struktur halaman detail artikel kegiatan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn btn-outline !min-h-[36px] !py-1.5 !px-3"
            >
              <X size={15} /> Tutup
            </button>
          </div>

          {/* 1. Judul Artikel */}
          <div className="field">
            <label className="label">1. Judul Artikel *</label>
            <input
              className="input"
              value={form.titleId}
              onChange={(e) => setForm((s) => ({ ...s, titleId: e.target.value }))}
              required
              minLength={5}
              placeholder="Contoh: Pengobatan Massal Sapi & Pemberian Vitamin Ternak"
            />
          </div>

          {/* 2. Foto Dokumentasi Utama & Caption */}
          <div className="border-t border-line pt-4 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4 items-end">
              <div className="field">
                <label className="label">2. Foto Dokumentasi Utama</label>
                <input
                  className="input"
                  value={form.imageUrl}
                  onChange={(e) => setForm((s) => ({ ...s, imageUrl: e.target.value }))}
                  placeholder="/uploads/... atau https://..."
                />
              </div>
              <label className="btn btn-outline cursor-pointer justify-center">
                <UploadCloud size={16} /> {uploading ? 'Mengunggah...' : 'Unggah Foto Utama'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleUploadHero(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {form.imageUrl && (
              <img
                src={form.imageUrl}
                alt="Preview foto utama kegiatan"
                className="w-full max-w-md aspect-[16/10] object-cover rounded-xl border border-line"
              />
            )}

            <div className="field">
              <label className="label">Caption Foto Utama (opsional)</label>
              <input
                className="input"
                value={form.imageCaption}
                onChange={(e) => setForm((s) => ({ ...s, imageCaption: e.target.value }))}
                maxLength={300}
                placeholder="Contoh: Tim mahasiswa & dosen FKH UGM mempersiapkan perlengkapan pengobatan massal..."
              />
            </div>
          </div>

          {/* 3. Ringkasan Kegiatan (Kotak Sorotan) */}
          <div className="border-t border-line pt-4 field">
            <label className="label">3. Ringkasan Kegiatan (Kotak Sorotan) *</label>
            <textarea
              className="input min-h-24"
              value={form.summaryId}
              onChange={(e) => setForm((s) => ({ ...s, summaryId: e.target.value }))}
              required
              minLength={10}
              placeholder="Intisari kegiatan yang tampil di kotak sorotan bagian atas artikel..."
            />
          </div>

          {/* 4. Isi Narasi Artikel */}
          <div className="field">
            <label className="label">4. Isi Narasi Artikel</label>
            <textarea
              className="input min-h-36"
              value={form.bodyId}
              onChange={(e) => setForm((s) => ({ ...s, bodyId: e.target.value }))}
              placeholder="Tulis latar belakang, pelaksanaan di lapangan, dan hasil pendampingan..."
            />
          </div>

          {/* 5. Galeri Foto Dokumentasi */}
          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="label !mb-0">5. Galeri Dokumentasi Kegiatan (maks. 6 foto)</label>
              <label className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs cursor-pointer">
                <Images size={14} /> Tambah Foto Galeri ({form.galleryUrls.length}/6)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadGallery(e.target.files)}
                />
              </label>
            </div>
            {form.galleryUrls.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {form.galleryUrls.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative rounded-xl overflow-hidden border border-line">
                    <img src={url} alt={`Galeri ${idx + 1}`} className="w-full aspect-[4/3] object-cover" />
                    <button
                      type="button"
                      aria-label="Hapus foto galeri"
                      onClick={() =>
                        setForm((s) => ({ ...s, galleryUrls: s.galleryUrls.filter((_, i) => i !== idx) }))
                      }
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white grid place-items-center"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. Status Publikasi */}
          <label className="flex items-center gap-3 text-sm font-semibold border-t border-line pt-4">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm((s) => ({ ...s, isPublished: e.target.checked }))}
            />
            <span>Publikasikan langsung di halaman Kegiatan publik</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-outline">
              Batal
            </button>
            <button type="submit" disabled={saving || uploading} className="btn btn-primary">
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="card p-8 text-center text-sm text-muted">Memuat artikel kegiatan...</div>
      ) : activities.length === 0 ? (
        <div className="empty">
          <CalendarDays size={32} className="mx-auto mb-3" />
          <div className="font-extrabold">Belum ada artikel kegiatan</div>
          <p className="text-sm mt-1">Klik &ldquo;Tambah Artikel Kegiatan&rdquo; untuk membuat dokumentasi pertama.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {activities.map((a) => {
            const isHidden = !a.is_published;
            const isToggling = togglingId === a.id;
            return (
              <article
                key={a.id}
                className={`relative card p-5 flex flex-col sm:flex-row gap-5 items-start justify-between transition ${
                  isHidden ? 'border-dashed bg-ivory/70' : ''
                }`}
              >
                {isToggling && (
                  <div
                    aria-busy="true"
                    className="absolute inset-0 z-10 rounded-2xl bg-white/80 backdrop-blur-[1.5px] flex items-center justify-center gap-2 text-xs font-bold text-forest-800"
                  >
                    <Loader2 size={15} className="animate-spin" />
                    {isHidden ? 'Menampilkan artikel...' : 'Menyembunyikan artikel...'}
                  </div>
                )}

                <div className={`flex gap-4 items-start flex-1 ${isHidden ? 'opacity-80' : ''}`}>
                  {a.image_url && (
                    <img
                      src={a.image_url}
                      alt={a.title_id}
                      loading="lazy"
                      decoding="async"
                      className={`w-28 h-20 object-cover rounded-lg border border-line shrink-0 ${
                        isHidden ? 'grayscale' : ''
                      }`}
                    />
                  )}
                  <div>
                    <span className={`pill inline-flex items-center gap-1 ${isHidden ? 'pill-gray' : 'pill-green'}`}>
                      {isHidden ? (
                        <>
                          <EyeOff size={11} /> Disembunyikan
                        </>
                      ) : (
                        'Terbit'
                      )}
                    </span>
                    <h3 className="font-extrabold text-forest-900 mt-2">{a.title_id}</h3>
                    <p className="text-sm text-muted mt-1 line-clamp-2">{a.summary_id}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => openEdit(a)}
                    className="btn btn-outline !min-h-[38px] !py-1.5 !px-3 text-xs"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => handleToggleVisibility(a)}
                    className={`btn !min-h-[38px] !py-1.5 !px-3 text-xs ${
                      isHidden ? 'btn-primary' : 'btn-outline !text-slate-700'
                    }`}
                  >
                    {isHidden ? (
                      <>
                        <Eye size={14} /> Tampilkan
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} /> Sembunyikan
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={() => handleDelete(a)}
                    className="btn btn-outline !min-h-[38px] !py-1.5 !px-3 text-xs !text-red-700 !border-red-200 hover:!bg-red-50"
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
