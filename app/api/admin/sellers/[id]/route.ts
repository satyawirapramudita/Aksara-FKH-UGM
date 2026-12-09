import { NextRequest,NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb,audit } from '@/lib/db';
import { z } from 'zod';
const schema=z.object({decision:z.enum(['approve','reject','suspend','revoke','verify_whatsapp']),groupId:z.string().optional()});
export async function PATCH(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 const actor=await requireRole(['admin','super_admin']);if(!actor)return NextResponse.json({error:'Akses ditolak.'},{status:403});
 try{const {id}=await params;const d=schema.parse(await req.json());const db=getDb();
  const user=db.prepare(`SELECT id,role,whatsapp_number,whatsapp_verified FROM users WHERE id=?`).get(id) as any;if(!user)return NextResponse.json({error:'Akun tidak ditemukan.'},{status:404});
  if(d.decision==='verify_whatsapp'){ db.prepare(`UPDATE users SET whatsapp_verified=1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND whatsapp_number IS NOT NULL`).run(id); audit(actor.id,'seller.whatsapp_manually_verified','user',id,{}); return NextResponse.json({ok:true,whatsappVerified:true}); }
  const accountStatus=d.decision==='approve'?'active':d.decision==='reject'?'rejected':d.decision==='suspend'?'suspended':'revoked';
  const role=d.decision==='approve'?'seller':user.role;
  if(d.decision==='approve'&&!d.groupId)return NextResponse.json({error:'Pilih kelompok untuk seller.'},{status:400});
  if(d.decision==='approve'&&(!user.whatsapp_number||!user.whatsapp_verified))return NextResponse.json({error:'Verifikasi nomor WhatsApp aktif sebelum menyetujui akun seller.'},{status:400});
  db.prepare(`UPDATE users SET account_status=?,role=?,partner_group_id=COALESCE(?,partner_group_id),updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(accountStatus,role,d.groupId||null,id);
  audit(actor.id,`seller.${d.decision}`,'user',id,{groupId:d.groupId||null});
  return NextResponse.json({ok:true,status:accountStatus});
 }catch(e:any){return NextResponse.json({error:e?.issues?.[0]?.message||'Gagal memperbarui akun.'},{status:400});}
}
