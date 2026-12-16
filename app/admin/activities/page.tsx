import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import AdminActivitiesClient from '@/components/admin-activities-client';

export const dynamic = 'force-dynamic';

/**
 * Super Admin exclusive page for managing Kegiatan (Activities) articles:
 * create, edit, publish/draft, and delete.
 */
export default async function AdminActivitiesPage() {
  const user = await getSession();
  if (!user) redirect('/auth/login');
  if (user.role !== 'super_admin') {
    redirect(user.role === 'admin' ? '/admin/dashboard' : '/seller/dashboard');
  }

  return (
    <DashboardShell mode="admin" user={user} active="/admin/activities">
      <div className="eyebrow">SUPER ADMIN WORKSPACE</div>
      <h1 className="h1 text-forest-900 mt-2">Kelola Artikel Kegiatan</h1>
      <p className="text-sm text-muted mt-2">
        Otorisasi khusus Super Admin untuk menambah, mengedit, mempublikasikan, dan menghapus artikel dokumentasi pada halaman Kegiatan.
      </p>
      <div className="mt-7">
        <AdminActivitiesClient />
      </div>
    </DashboardShell>
  );
}
