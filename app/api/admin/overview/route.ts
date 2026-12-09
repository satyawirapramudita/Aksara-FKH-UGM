import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb } from '@/lib/db';
export async function GET(){
 const user=await requireRole(['admin','super_admin']); if(!user)return NextResponse.json({error:'Akses ditolak.'},{status:403});
 const db=getDb();
 const count=(sql:string)=>Number((db.prepare(sql).get() as any).n||0);
 return NextResponse.json({
  sellersPending:count(`SELECT COUNT(*) n FROM users WHERE role='pending_seller' AND account_status='pending'`),
  reviewsPending:count(`SELECT COUNT(*) n FROM product_revisions WHERE status='pending_review'`),
  productsPublished:count(`SELECT COUNT(*) n FROM products WHERE moderation_status='published' AND public_visibility=1`),
  outboundClicks:count(`SELECT COUNT(*) n FROM outbound_click_events`),
  pageViews:count(`SELECT COUNT(*) n FROM page_view_events`),
  recentAudit:db.prepare(`SELECT a.*,u.display_name FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT 8`).all()
 });
}
