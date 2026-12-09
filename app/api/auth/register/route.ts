import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { getDb, audit } from '@/lib/db';
import { normalizeIndonesianPhone, isValidIndonesianPhone } from '@/lib/utils';
const schema = z.object({displayName:z.string().min(3).max(100),email:z.string().email(),password:z.string().min(8),whatsapp:z.string().min(9).max(16).refine(isValidIndonesianPhone,'Nomor harus berupa nomor Indonesia yang valid.'),groupSlug:z.enum(['sedyo-makmur','sedyo-manunggal'])});
export async function POST(req:NextRequest) {
 try {
  const input=schema.parse(await req.json()); const db=getDb();
  const group=db.prepare(`SELECT id FROM partner_groups WHERE slug=?`).get(input.groupSlug) as any;
  if(!group) return NextResponse.json({error:'Kelompok tidak ditemukan.'},{status:400});
  const id=randomUUID();
  db.prepare(`INSERT INTO users (id,email,password_hash,display_name,role,account_status,partner_group_id,whatsapp_number) VALUES (?,?,?,?, 'pending_seller','pending',?,?)`)
   .run(id,input.email.toLowerCase(),bcrypt.hashSync(input.password,10),input.displayName,group.id,normalizeIndonesianPhone(input.whatsapp));
  audit(id,'seller.registered','user',id,{groupSlug:input.groupSlug});
  return NextResponse.json({ok:true,status:'pending',message:'Pendaftaran diterima. Akun menunggu verifikasi administrator.'},{status:201});
 } catch(e:any) { const msg=e?.code==='SQLITE_CONSTRAINT_UNIQUE'?'Email sudah terdaftar.':e?.issues?.[0]?.message||'Pendaftaran gagal.'; return NextResponse.json({error:msg},{status:400}); }
}
