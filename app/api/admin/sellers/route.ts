import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb } from '@/lib/db';
export async function GET(){
 const user=await requireRole(['admin','super_admin']);if(!user)return NextResponse.json({error:'Akses ditolak.'},{status:403});
 const rows=getDb().prepare(`SELECT u.id,u.email,u.display_name,u.role,u.account_status,u.whatsapp_number,u.whatsapp_verified,u.created_at,g.name_id group_name FROM users u LEFT JOIN partner_groups g ON g.id=u.partner_group_id WHERE u.role IN ('pending_seller','seller') ORDER BY CASE u.account_status WHEN 'pending' THEN 0 ELSE 1 END,u.created_at DESC`).all();
 return NextResponse.json({sellers:rows});
}
