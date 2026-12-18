import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import AdminCmsClient from '@/components/admin-cms-client';

export const dynamic = 'force-dynamic';

/**
 * Super Admin CMS Visibility page (/admin/cms).
 */
export default async function AdminCms() {
  const u = await getSession();
  if (!u) redirect('/auth/login');
  if (u.role !== 'super_admin') redirect(u.role === 'admin' ? '/admin/dashboard' : '/seller/dashboard');

  return (
    <DashboardShell mode="admin" user={u} active="/admin/cms">
      <div className="eyebrow">SUPER ADMIN WORKSPACE</div>
      <h1 className="h1 text-forest-900 mt-2">CMS Visibilitas Halaman</h1>
      <p className="text-sm text-muted mt-2">
        Otorisasi khusus Super Admin untuk menampilkan atau menyembunyikan halaman publik utama.
      </p>
      <div className="mt-7">
        <AdminCmsClient isSuperAdmin={true} />
      </div>
    </DashboardShell>
  );
}
