import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import { getDb } from '@/lib/db';
import NewProductForm from '@/components/new-product-form';

export const dynamic = 'force-dynamic';

export default async function NewProduct() {
  const user = await getSession();
  if (!user) redirect('/auth/login');
  if (!['seller', 'admin', 'super_admin'].includes(user.role)) redirect('/seller/pending');
  if (!user.partnerGroupId) redirect('/seller/profile');

  const sellerRow = getDb()
    .prepare(`SELECT display_name, whatsapp_number FROM users WHERE id=?`)
    .get(user.id) as { display_name?: string; whatsapp_number?: string | null } | undefined;

  return (
    <DashboardShell user={user} active="/seller/products/new">
      <div className="mb-7">
        <div className="eyebrow">SELLER WORKSPACE</div>
        <h1 className="h1 text-forest-900 mt-2">Tambah produk baru</h1>
        <p className="text-sm text-muted mt-2">
          Listing Pedet, Pejantan, dan Indukan langsung tayang di halaman utama dan katalog, serta tetap dapat dikelola oleh admin.
        </p>
      </div>
      <NewProductForm
        groupId={user.partnerGroupId}
        currentSeller={{
          id: user.id,
          displayName: sellerRow?.display_name || user.displayName,
          whatsappNumber: sellerRow?.whatsapp_number || '',
        }}
      />
    </DashboardShell>
  );
}
