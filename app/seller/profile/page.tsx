import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import SellerProfileForm from '@/components/seller-profile-form';
import ChangePasswordCard from '@/components/change-password-card';

export const dynamic = 'force-dynamic';

/**
 * Seller Profile, Contact, and Password Management page (/seller/profile).
 */
export default async function SellerProfile() {
  const user = await getSession();
  if (!user) redirect('/auth/login');

  return (
    <DashboardShell user={user} active="/seller/profile">
      <div className="mb-7">
        <div className="eyebrow">PORTAL PENJUAL</div>
        <h1 className="h1 text-forest-900 mt-2">Profil, Kontak &amp; Kata Sandi</h1>
        <p className="text-sm text-muted mt-2">
          Perbarui informasi akun yang digunakan pada listing ternak serta ubah kata sandi Anda.
        </p>
      </div>
      <div className="space-y-6">
        <SellerProfileForm />
        <ChangePasswordCard />
      </div>
    </DashboardShell>
  );
}
