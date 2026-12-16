import { redirect, notFound } from 'next/navigation';
import DashboardShell from '@/components/dashboard-shell';
import { getSession } from '@/lib/auth';
import { getDb } from '@/lib/db';
import NewProductForm from '@/components/new-product-form';

export const dynamic = 'force-dynamic';

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSession();
  if (!user) redirect('/auth/login');
  if (!['seller', 'admin', 'super_admin'].includes(user.role) || !user.partnerGroupId) redirect('/seller/dashboard');

  const { id } = await params;
  const db = getDb();
  const p = db
    .prepare(
      `SELECT p.*, c.slug category_slug,
              o.display_name owner_name, o.whatsapp_number owner_whatsapp,
              o.consent_status owner_consent, o.contact_seller_id
       FROM products p
       JOIN categories c ON c.id=p.category_id
       LEFT JOIN owner_profiles o ON o.id=p.owner_profile_id
       WHERE p.id=?`
    )
    .get(id) as any;

  if (!p) notFound();
  if (user.role === 'seller' && (p.created_by !== user.id || p.partner_group_id !== user.partnerGroupId)) notFound();

  const media = db.prepare(`SELECT url FROM product_media WHERE product_id=? ORDER BY sort_order`).all(id) as any[];
  const links = db
    .prepare(`SELECT channel, destination_url FROM marketplace_links WHERE product_id=? AND is_active=1`)
    .all(id) as any[];
  const sellerRow = db
    .prepare(`SELECT display_name, whatsapp_number FROM users WHERE id=?`)
    .get(user.id) as { display_name?: string; whatsapp_number?: string | null } | undefined;

  const product = {
    ...p,
    media,
    shopee_url: links.find((x) => x.channel === 'shopee')?.destination_url || '',
    tokopedia_url: links.find((x) => x.channel === 'tokopedia')?.destination_url || '',
  };

  return (
    <DashboardShell user={user} active="/seller/products">
      <div className="mb-7">
        <div className="eyebrow">SELLER WORKSPACE</div>
        <h1 className="h1 text-forest-900 mt-2">Perbarui Listing Produk</h1>
        <p className="text-sm text-muted mt-2">
          Perubahan data Pedet, Pejantan, dan Indukan langsung diperbarui di halaman utama dan katalog, dengan histori perubahan yang tetap dapat dikelola admin.
        </p>
      </div>
      <NewProductForm
        groupId={user.partnerGroupId}
        product={product}
        currentSeller={{
          id: user.id,
          displayName: sellerRow?.display_name || user.displayName,
          whatsappNumber: sellerRow?.whatsapp_number || '',
        }}
      />
    </DashboardShell>
  );
}
