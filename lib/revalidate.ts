import { revalidatePath } from 'next/cache';

/**
 * On-demand ISR revalidation helpers.
 * Called by mutating API routes so cached public pages (ISR) update immediately
 * whenever Admin, Super Admin, or Seller changes data.
 */
export function revalidatePublicCms() {
  try {
    revalidatePath('/id', 'layout');
    revalidatePath('/id');
    revalidatePath('/id/partners');
    revalidatePath('/id/activities');
    revalidatePath('/id/products');
  } catch {
    // Ignore outside request context
  }
}

export function revalidatePublicCatalog() {
  try {
    revalidatePath('/id/products');
    revalidatePath('/id/products/[slug]', 'page');
    revalidatePath('/id');
  } catch {
    // Ignore outside request context
  }
}

export function revalidatePublicActivities() {
  try {
    revalidatePath('/id/activities');
    revalidatePath('/id/activities/[slug]', 'page');
    revalidatePath('/id');
  } catch {
    // Ignore outside request context
  }
}
