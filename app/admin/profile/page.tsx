import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import ChangePasswordCard from '@/components/change-password-card';
import { ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

/**
 * Admin & Super Admin Profile & Password Management page (/admin/profile).
 */
export default async function AdminProfile() {
  const user = await getSession();
  if (!user) redirect('/auth/login');
  if (!['admin', 'super_admin'].includes(user.role)) redirect('/seller/profile');

  const isSuperAdmin = user.role === 'super_admin';

  return (
    <DashboardShell mode="admin" user={user} active="/admin/profile">
      <div className="mb-7">
        <div className="eyebrow">{isSuperAdmin ? 'SUPER ADMIN WORKSPACE' : 'ADMIN WORKSPACE'}</div>
        <h1 className="h1 text-forest-900 mt-2">Profil &amp; Keamanan Akun</h1>
        <p className="text-sm text-muted mt-2">
          Informasi akun aktif dan pengaturan kata sandi untuk {isSuperAdmin ? 'Super Admin' : 'Admin'}.
        </p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <div className="card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-forest-900 text-harvest grid place-items-center shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-forest-900 text-base">{user.displayName}</span>
              <span className={`pill ${isSuperAdmin ? 'pill-yellow' : 'pill-green'}`}>
                {isSuperAdmin ? 'Super Admin' : 'Admin'}
              </span>
            </div>
            <div className="text-xs text-muted mt-1 truncate">{user.email}</div>
          </div>
        </div>

        <ChangePasswordCard />
      </div>
    </DashboardShell>
  );
}
