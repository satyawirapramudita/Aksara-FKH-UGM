import { z } from 'zod';

/**
 * Validates that an image URL is either a safe local upload/asset path
 * (/uploads/... or /images/...) or an HTTPS URL.
 */
function isSafeImageUrl(val: string): boolean {
  if (!val) return true;
  if (val.startsWith('/uploads/') || val.startsWith('/images/')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const activitySchema = z.object({
  titleId: z.string().trim().min(5, 'Judul (ID) minimal 5 karakter.').max(180),
  titleEn: z.string().trim().max(180).optional().default(''),
  summaryId: z.string().trim().min(10, 'Ringkasan (ID) minimal 10 karakter.').max(1000),
  summaryEn: z.string().trim().max(1000).optional().default(''),
  bodyId: z.string().trim().max(10000).optional().default(''),
  partnerGroupId: z.string().trim().optional().nullable(),
  imageUrl: z
    .string()
    .trim()
    .max(2048)
    .refine(isSafeImageUrl, 'URL gambar harus berupa path /uploads/ atau tautan HTTPS yang valid.')
    .optional()
    .nullable(),
  imageCaption: z.string().trim().max(300).optional().default(''),
  galleryUrls: z
    .array(
      z
        .string()
        .trim()
        .max(2048)
        .refine(isSafeImageUrl, 'URL foto galeri tidak valid.')
    )
    .max(6)
    .optional()
    .default([]),
  eventDate: z.string().trim().max(30).optional().nullable(),
  isPublished: z.boolean().default(true),
});
