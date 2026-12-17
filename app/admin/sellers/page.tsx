import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import AdminSellersClient from '@/components/admin-sellers-client';

export const dynamic = 'force-dynamic';

/**
 * Admin / Super Admin Account Management Page (/admin/sellers).
 * - Admin: Manages seller accounts (create, edit, change group, suspend/activate).
 * - Super Admin: Additionally creates and manages Admin accounts.
 */
export default async function AdminSellers() {
  const u = await getSession();
  if (!u) redirect('/auth/login');
  if (!['admin', 'super_admin'].includes(u.role)) redirect('/seller/dashboard');

  const isSuperAdmin = u.role === 'super_admin';

  return (
    <DashboardShell mode="admin" user={u} active="/admin/sellers">
      <div className="eyebrow">{isSuperAdmin ? 'SUPER ADMIN WORKSPACE' : 'ADMIN WORKSPACE'}</div>
      <h1 className="h1 text-forest-900 mt-2">
        {isSuperAdmin ? 'Kelola Akun Penjual & Admin' : 'Kelola Akun Penjual'}
      </h1>
      <p className="text-sm text-muted mt-2">
        {isSuperAdmin
          ? 'Kelola akun peternak mitra serta tambahkan dan atur akun Admin Program Aksara Peduli.'
          : 'Tambahkan akun penjual baru, perbarui informasi & kelompok ternak, atau nonaktifkan akun jika diperlukan.'}
      </p>
      <div className="mt-7">
        <AdminSellersClient isSuperAdmin={isSuperAdmin} />
      </div>
    </DashboardShell>
  );
}
