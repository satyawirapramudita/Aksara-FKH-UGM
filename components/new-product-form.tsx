'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, ChevronLeft, ChevronRight, Save, Search, UserCheck, Users, X } from 'lucide-react';
import { isSellerLivestockCategory, categoryLabels } from '@/lib/utils';

type SellerOption = {
  id: string;
  displayName: string;
  role?: string;
  roleLabel?: string;
  partnerGroupId: string | null;
  partnerGroupName: string;
  whatsappMasked: string | null;
  hasWhatsapp: boolean;
};

type CurrentSellerInfo = {
  id: string;
  displayName: string;
  whatsappNumber: string;
};

type Form = {
  categorySlug: string;
  titleId: string;
  descriptionId: string;
  priceAmount: string;
  priceType: string;
  cattleCode: string;
  breed: string;
  sex: string;
  ageMonths: string;
  bodyWeightKg: string;
  healthSummary: string;
  reproductiveSummary: string;
  contactPersonMode: 'self' | 'other_seller';
  contactSellerId: string;
  contactSellerLabel: string;
  ownerName: string;
  ownerWhatsapp: string;
  ownerConsent: boolean;
  netWeightKg: string;
  ingredients: string;
  nutrition: string;
  targetLivestock: string;
  feedingInstructions: string;
  storageInstructions: string;
  marketplaceShopee: string;
  marketplaceTokopedia: string;
};

const initial: Form = {
  categorySlug: 'pedet-sapi',
  titleId: '',
  descriptionId: '',
  priceAmount: '',
  priceType: 'contact_for_quote',
  cattleCode: '',
  breed: '',
  sex: '',
  ageMonths: '',
  bodyWeightKg: '',
  healthSummary: '',
  reproductiveSummary: '',
  contactPersonMode: 'self',
  contactSellerId: '',
  contactSellerLabel: '',
  ownerName: '',
  ownerWhatsapp: '',
  ownerConsent: false,
  netWeightKg: '',
  ingredients: '',
  nutrition: '',
  targetLivestock: '',
  feedingInstructions: '',
  storageInstructions: '',
  marketplaceShopee: '',
  marketplaceTokopedia: '',
};

/**
 * 3-step Seller product form for Pedet, Pejantan, and Indukan.
 * Supports choosing either the logged-in seller or another active seller
 * searched from the database as the listing's Contact Person.
 */
export default function NewProductForm({
  groupId,
  product,
  currentSeller,
}: {
  groupId: string;
  product?: any;
  currentSeller?: CurrentSellerInfo;
}) {
  const draftKey = `banyurejo-product-draft-${product?.id || 'new'}`;
  const isEditingOtherSeller = Boolean(
    product?.contact_seller_id && currentSeller?.id && product.contact_seller_id !== currentSeller.id
  );

  const initialForm: Form = product
    ? {
        ...initial,
        categorySlug: product.category_slug,
        titleId: product.title_id,
        descriptionId: product.description_id,
        priceAmount: product.price_amount_idr?.toString() || '',
        priceType: product.price_type,
        cattleCode: product.cattle_code || '',
        breed: product.breed || '',
        sex: product.sex || '',
        ageMonths: product.age_months?.toString() || '',
        bodyWeightKg: product.body_weight_kg?.toString() || '',
        healthSummary: product.health_summary_public || '',
        reproductiveSummary: product.reproductive_summary_public || '',
        contactPersonMode: isEditingOtherSeller ? 'other_seller' : 'self',
        contactSellerId: isEditingOtherSeller ? product.contact_seller_id : currentSeller?.id || '',
        contactSellerLabel: isEditingOtherSeller ? product.owner_name || '' : '',
        ownerName: product.owner_name || currentSeller?.displayName || '',
        ownerWhatsapp: product.owner_whatsapp || currentSeller?.whatsappNumber || '',
        ownerConsent: product.owner_consent === 'granted',
        netWeightKg: product.net_weight_kg?.toString() || '',
        ingredients: product.ingredients_public || '',
        nutrition: product.nutrition_highlights_public || '',
        targetLivestock: product.target_livestock || '',
        feedingInstructions: product.feeding_instructions_public || '',
        storageInstructions: product.storage_instructions_public || '',
        marketplaceShopee: product.shopee_url || '',
        marketplaceTokopedia: product.tokopedia_url || '',
      }
    : {
        ...initial,
        ownerName: currentSeller?.displayName || '',
        ownerWhatsapp: currentSeller?.whatsappNumber || '',
      };

  const [form, setForm] = useState<Form>(initialForm);
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>(product?.media?.map((m: any) => m.url) || []);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [restored, setRestored] = useState(false);

  // Live seller search state for Contact Person ("other_seller" mode)
  const [sellerQuery, setSellerQuery] = useState('');
  const [sellerResults, setSellerResults] = useState<SellerOption[]>([]);
  const [searchingSellers, setSearchingSellers] = useState(false);
  const [searchError, setSearchError] = useState('');

  const router = useRouter();

  function update<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  useEffect(() => {
    const raw = localStorage.getItem(draftKey);
    if (raw) {
      try {
        setForm({ ...initialForm, ...JSON.parse(raw) });
        setRestored(true);
      } catch {
        // Ignore malformed local draft
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(draftKey, JSON.stringify(form));
  }, [form, draftKey]);

  // Fetch matching active seller accounts whenever "other_seller" mode is active
  useEffect(() => {
    if (form.contactPersonMode !== 'other_seller') return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingSellers(true);
      setSearchError('');
      try {
        const res = await fetch(`/api/seller/contacts?q=${encodeURIComponent(sellerQuery.trim())}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Gagal memuat daftar seller.');
        if (!cancelled) setSellerResults(Array.isArray(json.sellers) ? json.sellers : []);
      } catch (e: any) {
        if (!cancelled) setSearchError(e.message || 'Gagal mencari akun seller.');
      } finally {
        if (!cancelled) setSearchingSellers(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.contactPersonMode, sellerQuery]);

  function pick(list: FileList | null) {
    if (!list) return;
    const next = Array.from(list).slice(0, 6);
    setFiles(next);
    setPreviews(next.map((f) => URL.createObjectURL(f)));
    setMediaUrls([]);
  }

  async function upload() {
    if (files.length === 0) return [];
    setUploading(true);
    const urls: string[] = [];
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const r = await fetch('/api/uploads', { method: 'POST', body: fd });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Upload gagal');
        urls.push(j.url);
      }
      setMediaUrls(urls);
      return urls;
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (step === 2 && isSellerLivestockCategory(form.categorySlug)) {
      if (form.contactPersonMode === 'other_seller' && !form.contactSellerId) {
        setError('Silakan cari dan pilih akun seller sebagai Contact Person terlebih dahulu.');
        return;
      }
      if (form.contactPersonMode === 'other_seller' && !form.ownerConsent) {
        setError('Centang persetujuan Contact Person terlebih dahulu sebelum melanjutkan.');
        return;
      }
    }
    if (step < 3) {
      setStep((s) => s + 1);
      return;
    }
    setBusy(true);
    try {
      let urls = mediaUrls;
      if (files.length && !urls.length) urls = await upload();
      const payload: any = {
        ...form,
        partnerGroupId: groupId,
        contactPersonMode: form.contactPersonMode,
        contactSellerId: form.contactPersonMode === 'other_seller' ? form.contactSellerId : null,
        priceAmount: form.priceAmount ? Number(form.priceAmount) : null,
        ageMonths: form.ageMonths ? Number(form.ageMonths) : undefined,
        bodyWeightKg: form.bodyWeightKg ? Number(form.bodyWeightKg) : undefined,
        netWeightKg: form.netWeightKg ? Number(form.netWeightKg) : undefined,
        mediaUrls: urls,
      };
      const r = await fetch(product ? `/api/products/${product.id}` : '/api/products', {
        method: product ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Tidak dapat mengirim listing');
      localStorage.removeItem(draftKey);
      router.push('/seller/products?submitted=1');
      router.refresh();
    } catch (e: any) {
      setError(e.message || 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  }

  const cattle = isSellerLivestockCategory(form.categorySlug);
  const categoryName = categoryLabels[form.categorySlug]?.id || 'Ternak';

  return (
    <form onSubmit={submit} className="max-w-3xl">
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex items-center gap-2 flex-1">
            <div
              className={`w-8 h-8 rounded-full grid place-items-center text-xs font-extrabold ${
                step >= n ? 'bg-forest-900 text-white' : 'bg-white border border-line text-muted'
              }`}
            >
              {n}
            </div>
            <div className="text-xs font-bold text-muted hidden sm:block">
              {['Informasi produk', 'Detail, CP & media', 'Periksa & terbitkan'][n - 1]}
            </div>
            {n < 3 && <div className={`h-px flex-1 ${step > n ? 'bg-forest-700' : 'bg-line'}`} />}
          </div>
        ))}
      </div>

      {restored && (
        <div className="notice notice-green mb-5">
          Draft sebelumnya dipulihkan dari perangkat ini. Periksa kembali informasi sebelum dikirim.
        </div>
      )}

      {step === 1 && (
        <div className="card p-6 space-y-5">
          <div>
            <h2 className="h3 text-forest-900">Informasi dasar</h2>
            <p className="text-sm text-muted mt-1">
              Isi data awal ternak (Pedet, Pejantan, atau Indukan). Gunakan informasi yang benar dan dapat diverifikasi.
            </p>
          </div>
          <div className="field">
            <label className="label">Jenis ternak</label>
            <select
              className="input"
              value={form.categorySlug}
              onChange={(e) => update('categorySlug', e.target.value)}
            >
              <option value="pedet-sapi">Pedet</option>
              <option value="pejantan-sapi">Pejantan</option>
              <option value="indukan-sapi">Indukan</option>
            </select>
          </div>
          <div className="field">
            <label className="label">Nama produk</label>
            <input
              className="input"
              value={form.titleId}
              onChange={(e) => update('titleId', e.target.value)}
              required
              minLength={5}
              placeholder={
                form.categorySlug === 'pejantan-sapi'
                  ? 'Contoh: Pejantan Sapi Limousin 24 Bulan'
                  : form.categorySlug === 'indukan-sapi'
                  ? 'Contoh: Indukan Sapi PO Produktif'
                  : 'Contoh: Pedet Sapi Jantan Limousin Cross'
              }
            />
          </div>
          <div className="field">
            <label className="label">Deskripsi produk</label>
            <textarea
              className="input min-h-32"
              value={form.descriptionId}
              onChange={(e) => update('descriptionId', e.target.value)}
              required
              minLength={10}
              placeholder="Jelaskan informasi ternak secara faktual."
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="field">
              <label className="label">Harga (opsional, rupiah)</label>
              <input
                className="input"
                type="number"
                min="1"
                value={form.priceAmount}
                onChange={(e) => update('priceAmount', e.target.value)}
                placeholder="Kosongkan jika melalui negosiasi"
              />
            </div>
            <div className="field">
              <label className="label">Jenis harga</label>
              <select
                className="input"
                value={form.priceType}
                onChange={(e) => update('priceType', e.target.value)}
              >
                <option value="contact_for_quote">Hubungi untuk harga</option>
                <option value="negotiable">Dapat dinegosiasikan</option>
                <option value="fixed">Harga tetap</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card p-6 space-y-5">
          <div>
            <h2 className="h3 text-forest-900">Detail spesifik, Contact Person & dokumentasi</h2>
            <p className="text-sm text-muted mt-1">
              Lengkapi data fisik ternak, pilih Contact Person (akun sendiri atau akun seller lain), dan unggah foto.
            </p>
          </div>
          {cattle && (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="field">
                  <label className="label">Kode ternak / ear tag</label>
                  <input className="input" value={form.cattleCode} onChange={(e) => update('cattleCode', e.target.value)} />
                </div>
                <div className="field">
                  <label className="label">Ras / jenis sapi</label>
                  <input className="input" value={form.breed} onChange={(e) => update('breed', e.target.value)} />
                </div>
                <div className="field">
                  <label className="label">Jenis kelamin</label>
                  <select className="input" value={form.sex} onChange={(e) => update('sex', e.target.value)}>
                    <option value="">Pilih</option>
                    <option>Jantan</option>
                    <option>Betina</option>
                  </select>
                </div>
                <div className="field">
                  <label className="label">Umur (bulan)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max="240"
                    value={form.ageMonths}
                    onChange={(e) => update('ageMonths', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="label">Bobot badan (kg)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.bodyWeightKg}
                    onChange={(e) => update('bodyWeightKg', e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="label">Riwayat kesehatan (opsional)</label>
                  <input
                    className="input"
                    value={form.healthSummary}
                    onChange={(e) => update('healthSummary', e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label className="label">Ringkasan reproduksi (opsional)</label>
                <textarea
                  className="input"
                  value={form.reproductiveSummary}
                  onChange={(e) => update('reproductiveSummary', e.target.value)}
                />
              </div>

              {/* CONTACT PERSON SELECTOR (SELF OR SEARCH OTHER SELLER FROM DB) */}
              <div className="border-t border-line pt-5 space-y-4">
                <div>
                  <h3 className="font-extrabold text-forest-900">Contact Person Produk</h3>
                  <p className="text-xs text-muted mt-1">
                    Gunakan akun Anda sendiri atau pilih akun seller lain dari database sebagai Contact Person WhatsApp untuk pembeli.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      update('contactPersonMode', 'self');
                      update('contactSellerId', currentSeller?.id || '');
                      update('contactSellerLabel', '');
                    }}
                    className={`p-4 rounded-xl border text-left transition ${
                      form.contactPersonMode === 'self'
                        ? 'border-forest-900 bg-ivory ring-1 ring-forest-900'
                        : 'border-line bg-white hover:bg-ivory/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold text-sm text-forest-900">
                      <UserCheck size={17} /> Gunakan Akun Saya
                    </div>
                    <p className="text-xs text-muted mt-1">
                      {currentSeller?.displayName || 'Akun yang sedang login'}
                      {currentSeller?.whatsappNumber ? ` • ${currentSeller.whatsappNumber}` : ''}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      update('contactPersonMode', 'other_seller');
                      if (form.contactSellerId === currentSeller?.id) {
                        update('contactSellerId', '');
                        update('contactSellerLabel', '');
                      }
                    }}
                    className={`p-4 rounded-xl border text-left transition ${
                      form.contactPersonMode === 'other_seller'
                        ? 'border-forest-900 bg-ivory ring-1 ring-forest-900'
                        : 'border-line bg-white hover:bg-ivory/50'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-extrabold text-sm text-forest-900">
                      <Users size={17} /> Pilih Seller Lain (Cari dari Database)
                    </div>
                    <p className="text-xs text-muted mt-1">
                      Cari akun seller aktif lain untuk dijadikan Contact Person listing ini.
                    </p>
                  </button>
                </div>

                {form.contactPersonMode === 'self' ? (
                  <div className="grid sm:grid-cols-2 gap-4 bg-ivory/60 p-4 rounded-xl border border-line">
                    <div className="field">
                      <label className="label">Nama Contact Person</label>
                      <input
                        className="input"
                        value={form.ownerName}
                        onChange={(e) => update('ownerName', e.target.value)}
                        required
                      />
                    </div>
                    <div className="field">
                      <label className="label">WhatsApp Contact Person (+62)</label>
                      <input
                        className="input"
                        value={form.ownerWhatsapp}
                        onChange={(e) => update('ownerWhatsapp', e.target.value)}
                        required
                        placeholder="+628..."
                      />
                    </div>
                  </div>
                ) : (
                  <div className="bg-ivory/60 p-4 rounded-xl border border-line space-y-4">
                    {form.contactSellerId && form.contactSellerLabel ? (
                      <div className="flex items-center justify-between gap-3 bg-white border border-forest-700 rounded-xl p-4">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wide text-forest-700">
                            Contact Person Terpilih
                          </div>
                          <div className="font-extrabold text-forest-900 mt-0.5">{form.contactSellerLabel}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            update('contactSellerId', '');
                            update('contactSellerLabel', '');
                          }}
                          className="btn btn-outline !min-h-[36px] !py-1.5 !px-3 text-xs"
                        >
                          <X size={14} /> Ganti
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="field">
                          <label className="label">Cari Akun Penjual / Admin (Database)</label>
                          <div className="relative">
                            <Search
                              size={16}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
                            />
                            <input
                              type="text"
                              className="input !pl-10"
                              value={sellerQuery}
                              onChange={(e) => setSellerQuery(e.target.value)}
                              placeholder="Ketik nama penjual, admin, email, atau nama kelompok..."
                            />
                          </div>
                        </div>

                        {searchError && <div className="notice notice-red text-xs">{searchError}</div>}

                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {searchingSellers ? (
                            <p className="text-xs text-muted py-3 text-center">Mencari akun penjual &amp; admin...</p>
                          ) : sellerResults.length === 0 ? (
                            <p className="text-xs text-muted py-3 text-center">
                              Tidak ditemukan akun penjual atau admin aktif yang cocok dengan pencarian Anda.
                            </p>
                          ) : (
                            sellerResults.map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                disabled={!s.hasWhatsapp}
                                onClick={() => {
                                  update('contactSellerId', s.id);
                                  update(
                                    'contactSellerLabel',
                                    `${s.displayName} • ${s.partnerGroupName}${s.whatsappMasked ? ` (${s.whatsappMasked})` : ''}`
                                  );
                                  update('ownerName', s.displayName);
                                }}
                                className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                                  s.hasWhatsapp
                                    ? 'bg-white border-line hover:border-forest-700 hover:bg-ivory/40'
                                    : 'bg-white/60 border-line opacity-60 cursor-not-allowed'
                                }`}
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-sm text-forest-900">{s.displayName}</span>
                                    {s.role && s.role !== 'seller' && (
                                      <span className="pill pill-yellow !text-[10px] !py-0.5 !px-2">
                                        {s.roleLabel || 'Admin'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-muted mt-0.5">
                                    {s.partnerGroupName} •{' '}
                                    {s.hasWhatsapp ? s.whatsappMasked : 'Nomor WhatsApp belum diisi'}
                                  </div>
                                </div>
                                <span className={`pill ${s.hasWhatsapp ? 'pill-green' : 'pill-gray'}`}>
                                  {s.hasWhatsapp ? 'Pilih' : 'Tanpa WA'}
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      </>
                    )}

                    <label className="flex items-start gap-3 text-xs pt-1">
                      <input
                        type="checkbox"
                        checked={form.ownerConsent}
                        onChange={(e) => update('ownerConsent', e.target.checked)}
                        className="mt-1"
                      />
                      <span>
                        Saya telah memperoleh persetujuan dari akun penjual / admin yang dipilih untuk dicantumkan sebagai
                        Contact Person WhatsApp pada listing ternak ini.
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </>
          )}

          <div className="border-t border-line pt-5">
            <label className="label">Foto produk (maks. 6 gambar; JPG/PNG/WebP)</label>
            <label className="border border-dashed border-forest-700 rounded-xl p-6 grid place-items-center text-center cursor-pointer hover:bg-ivory">
              <UploadCloud className="text-forest-700" size={28} />
              <span className="font-extrabold text-forest-900 mt-2">Pilih foto dari perangkat</span>
              <span className="text-xs text-muted">Gambar akan dikompresi menjadi WebP sebelum diunggah.</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(e) => pick(e.target.files)}
              />
            </label>
            {(previews.length > 0 || mediaUrls.length > 0) && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {(previews.length ? previews : mediaUrls).map((src, i) => (
                  <img src={src} key={src} alt={`Preview ${i + 1}`} className="w-full aspect-square object-cover rounded-lg" />
                ))}
              </div>
            )}
            {mediaUrls.length > 0 && <p className="text-xs text-green-700 mt-2">{mediaUrls.length} foto berhasil diproses.</p>}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card p-6 space-y-5">
          <div>
            <h2 className="h3 text-forest-900">
              {product ? 'Periksa perubahan sebelum disimpan' : 'Periksa sebelum diterbitkan'}
            </h2>
            <p className="text-sm text-muted mt-1">
              Listing {categoryName} langsung tayang di halaman utama dan katalog tanpa menunggu verifikasi admin, namun tetap dapat dikelola oleh admin.
            </p>
          </div>
          <div className="bg-ivory rounded-xl p-5">
            <div className="text-xs text-muted">KATEGORI</div>
            <div className="font-extrabold text-forest-900">{categoryName}</div>
            <div className="text-xs text-muted mt-4">NAMA PRODUK</div>
            <div className="font-extrabold">{form.titleId || '—'}</div>
            <div className="text-xs text-muted mt-4">CONTACT PERSON</div>
            <div className="font-extrabold text-forest-900">
              {form.contactPersonMode === 'other_seller'
                ? form.contactSellerLabel || form.ownerName || 'Seller terpilih'
                : `${form.ownerName || currentSeller?.displayName || 'Akun Anda'} (Akun Sendiri)`}
            </div>
            <div className="text-xs text-muted mt-4">DESKRIPSI</div>
            <p className="text-sm">{form.descriptionId || '—'}</p>
            <div className="text-xs text-muted mt-4">DOKUMENTASI</div>
            <div className="text-sm">
              {files.length ? `${files.length} foto baru dipilih` : `${mediaUrls.length} foto tersimpan`}
            </div>
          </div>
          <div className="notice notice-green">
            Pengajuan dan perubahan <b>{categoryName}</b> langsung tayang ke halaman utama &amp; katalog. Histori perubahan tetap tercatat dan <b>Admin tetap dapat mengelola</b> listing kapan saja.
          </div>
        </div>
      )}

      {error && <div className="notice notice-red mt-4">{error}</div>}
      <div className="flex justify-between mt-6">
        <button
          type="button"
          className="btn btn-outline"
          disabled={step === 1 || busy}
          onClick={() => setStep((s) => s - 1)}
        >
          <ChevronLeft size={16} /> Kembali
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              localStorage.setItem(draftKey, JSON.stringify(form));
              setError('Draft tersimpan di perangkat ini.');
            }}
          >
            <Save size={15} /> Simpan Draft
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || uploading}>
            {step === 3
              ? busy
                ? 'Menyimpan...'
                : product
                ? `Simpan & Perbarui ${categoryName}`
                : `Terbitkan ${categoryName}`
              : 'Lanjut'}{' '}
            {step < 3 && <ChevronRight size={16} />}
          </button>
        </div>
      </div>
    </form>
  );
}
