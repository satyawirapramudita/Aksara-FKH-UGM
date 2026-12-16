import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import AdminReviewsClient from '@/components/admin-reviews-client';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const u = await getSession();
  if (!u) redirect('/auth/login');
  if (!['admin', 'super_admin'].includes(u.role)) redirect('/seller/dashboard');

  return (
    <DashboardShell mode="admin" user={u} active="/admin/reviews">
      <div className="eyebrow">KELOLA PRODUK ADMIN</div>
      <h1 className="h1 text-forest-900 mt-2">Kelola Produk</h1>
      <p className="text-sm text-muted mt-2">
        Kelola seluruh produk Non-Sapi (Pakan, Inseminator, Tali Medis) dan bantu peternak mengelola produk Ternak Sapi
        (Pedet, Pejantan, Indukan).
      </p>
      <div className="mt-7">
        <AdminReviewsClient />
      </div>
    </DashboardShell>
  );
}
