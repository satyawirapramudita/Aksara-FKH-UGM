import fs from 'node:fs';
import path from 'node:path';

export const SITE_IMAGE_SLOTS = [
  // Home (/id)
  { key: 'home.hero', page: 'Home (/id)', label: 'Hero Banner Utama', ratio: '16:9', aspectClass: 'aspect-[16/9]', hint: 'Banner full-bleed paling atas dengan overlay hijau gelap' },
  { key: 'home.collabBg', page: 'Home (/id)', label: 'Background Section Kolaborator', ratio: '16:9', aspectClass: 'aspect-[16/9]', hint: 'Latar belakang foto dengan HeroGradientOverlay' },
  { key: 'home.collabSedyoMakmur', page: 'Home (/id)', label: 'Kartu Sedyo Makmur (Home)', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Foto di sisi kiri kartu Sedyo Makmur pada Home' },
  { key: 'home.collabSedyoManunggal', page: 'Home (/id)', label: 'Kartu Sedyo Manunggal (Home)', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Foto di sisi kiri kartu Sedyo Manunggal pada Home' },
  { key: 'home.featuredPedet', page: 'Home (/id)', label: '4 Produk Unggulan — Pedet / Sapi', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Kartu unggulan Pedet / Sapi Berkualitas' },
  { key: 'home.featuredFeed', page: 'Home (/id)', label: '4 Produk Unggulan — Complete Feed', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Kartu unggulan Complete Feed Sapi Potong' },
  { key: 'home.featuredTali', page: 'Home (/id)', label: '4 Produk Unggulan — Tali Medis', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Kartu unggulan Tali Medis Penanganan Distokia' },
  { key: 'home.featuredInseminator', page: 'Home (/id)', label: '4 Produk Unggulan — Inseminator', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Kartu unggulan Alat Bantu Deteksi Estrus & IB' },
  { key: 'home.activityGallery1', page: 'Home (/id)', label: 'Galeri Kegiatan 1 — Pengobatan Masal', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Pengobatan Masal & Pemeriksaan Sapi' },
  { key: 'home.activityGallery2', page: 'Home (/id)', label: 'Galeri Kegiatan 2 — Complete Feed', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Pelatihan Pembuatan Complete Feed' },
  { key: 'home.activityGallery3', page: 'Home (/id)', label: 'Galeri Kegiatan 3 — Deteksi Estrus', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Aplikasi Alat Deteksi Estrus & IB' },
  { key: 'home.activityGallery4', page: 'Home (/id)', label: 'Galeri Kegiatan 4 — Tali Medis', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Pelatihan SOP Tali Medis Distokia' },
  { key: 'home.activityGallery5', page: 'Home (/id)', label: 'Galeri Kegiatan 5 — Sosialisasi', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Sosialisasi Kesehatan & Reproduksi' },
  { key: 'home.activityGallery6', page: 'Home (/id)', label: 'Galeri Kegiatan 6 — Pemeriksaan USG', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Pemeriksaan Kebuntingan & USG' },

  // Kolaborator (/id/partners)
  { key: 'partners.hero', page: 'Kolaborator (/id/partners)', label: 'Hero Banner Kolaborator', ratio: '16:9', aspectClass: 'aspect-[16/9]', hint: 'Banner atas halaman Kolaborator' },
  { key: 'partners.sedyoMakmur', page: 'Kolaborator (/id/partners)', label: 'Foto Kelompok Sedyo Makmur', ratio: '16:10', aspectClass: 'aspect-[16/10]', hint: 'Tampil di halaman Kolaborator & Detail Sedyo Makmur' },
  { key: 'partners.sedyoManunggal', page: 'Kolaborator (/id/partners)', label: 'Foto Kelompok Sedyo Manunggal', ratio: '16:10', aspectClass: 'aspect-[16/10]', hint: 'Tampil di halaman Kolaborator & Detail Sedyo Manunggal' },

  // Kegiatan (/id/activities)
  { key: 'activities.hero', page: 'Kegiatan (/id/activities)', label: 'Hero Banner Kegiatan', ratio: '16:9', aspectClass: 'aspect-[16/9]', hint: 'Banner atas halaman Dokumentasi Kegiatan' },
  { key: 'activities.fallback', page: 'Kegiatan (/id/activities)', label: 'Fallback Foto Artikel', ratio: '16:10', aspectClass: 'aspect-[16/10]', hint: 'Dipakai jika artikel tidak memiliki foto utama' },

  // Global Fallback
  { key: 'products.fallback', page: 'Produk & Global', label: 'Fallback Foto Produk', ratio: '4:3', aspectClass: 'aspect-[4/3]', hint: 'Dipakai jika produk belum memiliki foto' },
] as const;

export type SiteImageKey = (typeof SITE_IMAGE_SLOTS)[number]['key'];
export type SiteImagesMap = Record<SiteImageKey, string>;

const DEFAULT_IMAGES: SiteImagesMap = {
  'home.hero': '/images/aksara/hero-aksara.jpg',
  'home.collabBg': '/images/aksara/hero-aksara.jpg',
  'home.collabSedyoMakmur': '/images/aksara/sedyo-makmur.jpg',
  'home.collabSedyoManunggal': '/images/aksara/sedyo-manunggal.jpg',
  'home.featuredPedet': '/images/aksara/pedet-sapi.jpg',
  'home.featuredFeed': '/images/aksara/complete-feed.jpg',
  'home.featuredTali': '/images/aksara/tali-medis.jpg',
  'home.featuredInseminator': '/images/aksara/inseminator.jpg',
  'home.activityGallery1': '/images/aksara/pedet-sapi.jpg',
  'home.activityGallery2': '/images/aksara/complete-feed.jpg',
  'home.activityGallery3': '/images/aksara/inseminator.jpg',
  'home.activityGallery4': '/images/aksara/tali-medis.jpg',
  'home.activityGallery5': '/images/aksara/kegiatan-sosialisasi.jpg',
  'home.activityGallery6': '/images/aksara/kegiatan-usg.jpg',
  'partners.hero': '/images/aksara/hero-aksara.jpg',
  'partners.sedyoMakmur': '/images/aksara/sedyo-makmur.jpg',
  'partners.sedyoManunggal': '/images/aksara/sedyo-manunggal.jpg',
  'activities.hero': '/images/aksara/sedyo-makmur.jpg',
  'activities.fallback': '/images/aksara/hero-aksara.jpg',
  'products.fallback': '/images/aksara/pedet-sapi.jpg',
};

export const SITE_IMAGES_CONFIG_PATH = path.join(process.cwd(), 'lib', 'site-images.json');

/**
 * Reads the centralized static image assignments from `lib/site-images.json`,
 * falling back safely to defaults for any missing key.
 */
export function getSiteImages(): SiteImagesMap {
  try {
    const raw = fs.readFileSync(SITE_IMAGES_CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteImagesMap>;
    return { ...DEFAULT_IMAGES, ...parsed };
  } catch {
    return { ...DEFAULT_IMAGES };
  }
}

/**
 * Persists an updated image mapping to `lib/site-images.json`.
 */
export function saveSiteImages(nextMap: SiteImagesMap) {
  fs.writeFileSync(SITE_IMAGES_CONFIG_PATH, `${JSON.stringify(nextMap, null, 2)}\n`, 'utf8');
}
