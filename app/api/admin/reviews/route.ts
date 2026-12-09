import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb } from '@/lib/db';
export async function GET(){
 const user=await requireRole(['admin','super_admin']);if(!user)return NextResponse.json({error:'Akses ditolak.'},{status:403});
 const rows=getDb().prepare(`SELECT r.*,p.title_id,p.slug,p.category_id,p.owner_profile_id,c.slug category_slug,u.display_name submitter,g.name_id group_name,o.display_name owner_name,o.whatsapp_number owner_whatsapp,o.consent_status owner_consent_status,o.verification_status owner_verification_status FROM product_revisions r JOIN products p ON p.id=r.product_id JOIN categories c ON c.id=p.category_id JOIN users u ON u.id=r.submitted_by JOIN partner_groups g ON g.id=p.partner_group_id LEFT JOIN owner_profiles o ON o.id=p.owner_profile_id WHERE r.status IN ('pending_review','needs_revision') ORDER BY r.submitted_at ASC`).all() as any[];
 return NextResponse.json({reviews:rows.map(r=>({...r,content:JSON.parse(r.content_snapshot_json)}))});
}
