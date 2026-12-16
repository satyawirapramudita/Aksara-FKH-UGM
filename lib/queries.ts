import { getDb } from './db';

export type ProductRow = any;

export interface PublicProductFilters {
  q?: string;
  category?: string;
  group?: string;
  availability?: string;
  sex?: string;
  minAge?: number;
  maxAge?: number;
  minWeight?: number;
  maxWeight?: number;
  locale?: string;
}

/**
 * Fetches published public products with full filtering (keyword, category,
 * partner group, availability, cattle sex, age range, and weight range).
 */
export function publicProducts(filters: PublicProductFilters = {}) {
  const db = getDb();
  const where = [`p.moderation_status='published'`, `p.public_visibility=1`];
  const params: any[] = [];

  if (filters.q) {
    where.push(`(p.title_id LIKE ? OR p.description_id LIKE ? OR COALESCE(p.cattle_code,'') LIKE ?)`);
    params.push(`%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`);
  }
  if (filters.category) {
    where.push(`c.slug=?`);
    params.push(filters.category);
  }
  if (filters.group) {
    where.push(`g.slug=?`);
    params.push(filters.group);
  }
  if (filters.availability === 'available') {
    where.push(`p.availability_status='available'`);
  }
  if (filters.availability === 'sold') {
    where.push(`p.availability_status='sold'`);
  }
  if (filters.sex === 'Jantan' || filters.sex === 'Betina') {
    where.push(`p.sex=?`);
    params.push(filters.sex);
  }
  if (typeof filters.minAge === 'number' && !Number.isNaN(filters.minAge)) {
    where.push(`p.age_months >= ?`);
    params.push(filters.minAge);
  }
  if (typeof filters.maxAge === 'number' && !Number.isNaN(filters.maxAge)) {
    where.push(`p.age_months <= ?`);
    params.push(filters.maxAge);
  }
  if (typeof filters.minWeight === 'number' && !Number.isNaN(filters.minWeight)) {
    where.push(`p.body_weight_kg >= ?`);
    params.push(filters.minWeight);
  }
  if (typeof filters.maxWeight === 'number' && !Number.isNaN(filters.maxWeight)) {
    where.push(`p.body_weight_kg <= ?`);
    params.push(filters.maxWeight);
  }

  const rows = db
    .prepare(
      `SELECT p.*, c.slug AS category_slug, c.name_id AS category_name_id, c.name_en AS category_name_en,
              g.slug AS group_slug, g.name_id AS group_name_id, g.name_en AS group_name_en, g.location AS group_location,
              o.display_name AS owner_name, o.barn_patch_reference AS owner_barn_patch,
              o.verification_status AS owner_verification, o.whatsapp_number AS owner_whatsapp,
              (SELECT url FROM product_media pm WHERE pm.product_id=p.id ORDER BY sort_order LIMIT 1) AS image_url,
              (SELECT alt_text FROM product_media pm WHERE pm.product_id=p.id ORDER BY sort_order LIMIT 1) AS image_alt
       FROM products p
       JOIN categories c ON c.id=p.category_id
       JOIN partner_groups g ON g.id=p.partner_group_id
       LEFT JOIN owner_profiles o ON o.id=p.owner_profile_id
       WHERE ${where.join(' AND ')}
       ORDER BY p.is_featured DESC, p.created_at DESC`
    )
    .all(...params) as ProductRow[];

  return rows.map((r: any) => ({
    id: r.id,
    slug: r.slug,
    title: r.title_id,
    description: r.description_id,
    category: r.category_slug,
    categoryLabel: r.category_name_id,
    groupSlug: r.group_slug,
    groupName: r.group_name_id,
    groupLocation: r.group_location || 'Kalurahan Banyurejo, Tempel, Sleman',
    availability: r.availability_status,
    commercialization: r.commercialization_status,
    imageUrl: r.image_url,
    imageAlt: r.image_alt || r.title_id,
    featured: Boolean(r.is_featured),
    isDemo: Boolean(r.is_demo),
    priceAmount: r.price_amount_idr,
    priceUnit: r.price_unit || null,
    priceType: r.price_type,
    cattle: {
      code: r.cattle_code,
      breed: r.breed,
      sex: r.sex,
      ageMonths: r.age_months,
      weightKg: r.body_weight_kg,
      health: r.health_summary_public,
      reproductive: r.reproductive_summary_public,
    },
    feed: {
      netWeightKg: r.net_weight_kg,
      ingredients: r.ingredients_public,
      nutrition: r.nutrition_highlights_public,
      target: r.target_livestock,
      feeding: r.feeding_instructions_public,
      storage: r.storage_instructions_public,
    },
    innovation: {
      patentNumber: r.patent_number,
      patentHolder: r.patent_holder,
      inventors: r.inventor_credits,
      summary: r.technical_summary_public,
      safety: r.safety_note,
      operatorNote: r.operator_requirement_note,
      leadTimeDays: r.lead_time_days,
    },
    owner:
      r.owner_name && r.owner_verification === 'verified'
        ? { name: r.owner_name, barnPatch: r.owner_barn_patch, verified: true }
        : null,
    marketplaceLinks:
      !r.is_demo && (r.category_slug === 'complete-feed' || r.commercialization_status === 'approved')
        ? db
            .prepare(`SELECT channel, destination_url AS url FROM marketplace_links WHERE product_id=? AND is_active=1`)
            .all(r.id)
        : [],
    createdAt: r.created_at,
  }));
}

/**
 * Fetches a single published product by slug, including all gallery images.
 */
export function getProductBySlug(slug: string, locale = 'id') {
  const item = publicProducts({ locale }).find((p) => p.slug === slug);
  if (!item) return null;
  const media = getDb()
    .prepare(`SELECT id, url, alt_text AS alt FROM product_media WHERE product_id=? ORDER BY sort_order ASC`)
    .all(item.id) as Array<{ id: string; url: string; alt: string | null }>;
  return { ...item, media };
}

export function cmsPage(key: string) {
  return (getDb().prepare('SELECT * FROM cms_pages WHERE page_key=?').get(key) as any) || null;
}

/**
 * Checks whether a public page key is currently visible (controlled by Super Admin CMS).
 */
export function isCmsPageVisible(key: string): boolean {
  const row = getDb()
    .prepare('SELECT is_visible FROM cms_pages WHERE page_key=?')
    .get(key) as { is_visible?: number } | undefined;
  return row ? row.is_visible !== 0 : true;
}

/**
 * Checks whether ALL 6 CMS page keys are hidden by Super Admin (triggers UX-first Empty State).
 */
export function areAllCmsPagesHidden(): boolean {
  const row = getDb()
    .prepare(`SELECT COUNT(*) AS visible_count FROM cms_pages WHERE is_visible = 1`)
    .get() as { visible_count: number } | undefined;
  return row ? row.visible_count === 0 : false;
}
