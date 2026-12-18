import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import AdminSiteImagesClient from '@/components/admin-site-images-client';

export const dynamic = 'force-dynamic';

/**
 * Super Admin Visual Deployment Image Manager (/admin/images).
 * Allows visually verifying and assigning every static/non-product image slot
 * across Home, Kolaborator, Kegiatan, and Global fallbacks.
 */
export default async function AdminImagesPage() {
  const u = await getSession();
  if (!u) redirect('/auth/login');
  if (u.role !== 'super_admin') redirect(u.role === 'admin' ? '/admin/dashboard' : '/seller/dashboard');

  return (
    <DashboardShell mode="admin" user={u} active="/admin/images">
      <div className="eyebrow">SUPER ADMIN WORKSPACE</div>
      <h1 className="h1 text-forest-900 mt-2">Kelola Gambar Website</h1>
      <p className="text-sm text-muted mt-2">
        Verifikasi visual dan tentukan gambar untuk setiap section statis (non-produk) sebelum deployment.
      </p>
      <div className="mt-7">
        <AdminSiteImagesClient />
      </div>
    </DashboardShell>
  );
}
