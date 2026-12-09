import { NextRequest,NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getDb,audit } from '@/lib/db';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { isValidIndonesianPhone, normalizeIndonesianPhone, validateExternalUrl } from '@/lib/utils';
const schema=z.object({categorySlug:z.enum(['pedet-sapi','complete-feed']),partnerGroupId:z.string(),titleId:z.string().min(5).max(150),descriptionId:z.string().min(10).max(3000),priceAmount:z.number().int().positive().nullable().optional(),priceType:z.enum(['fixed','negotiable','contact_for_quote']).default('contact_for_quote'),cattleCode:z.string().optional(),breed:z.string().optional(),sex:z.enum(['Jantan','Betina']).optional(),ageMonths:z.number().int().min(0).max(240).optional(),bodyWeightKg:z.number().positive().optional(),healthSummary:z.string().max(1000).optional(),reproductiveSummary:z.string().max(1000).optional(),ownerName:z.string().optional(),ownerWhatsapp:z.string().min(9).max(16).refine(isValidIndonesianPhone,'Nomor WhatsApp harus berupa nomor Indonesia yang valid.').optional(),ownerConsent:z.boolean().optional(),netWeightKg:z.number().positive().optional(),ingredients:z.string().optional(),nutrition:z.string().optional(),targetLivestock:z.string().optional(),feedingInstructions:z.string().optional(),storageInstructions:z.string().optional(),marketplaceShopee:z.string().url().optional().or(z.literal('')),marketplaceTokopedia:z.string().url().optional().or(z.literal('')),mediaUrls:z.array(z.string().max(2048)).max(8).optional()});
export async function PUT(req:NextRequest,{params}:{params:Promise<{id:string}>}){
 const user=await requireRole(['seller','admin','super_admin']);if(!user)return NextResponse.json({error:'Akses ditolak.'},{status:403});
 try{
  const {id}=await params;const parsed=schema.parse(await req.json());const d={...parsed,ownerWhatsapp:parsed.ownerWhatsapp?normalizeIndonesianPhone(parsed.ownerWhatsapp):undefined};const db=getDb();
  const row=db.prepare(`SELECT p.*,c.slug category_slug FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=?`).get(id) as any;
  if(!row)return NextResponse.json({error:'Produk tidak ditemukan.'},{status:404});
  if(user.role==='seller'&&(row.created_by!==user.id||row.partner_group_id!==user.partnerGroupId))return NextResponse.json({error:'Anda tidak memiliki akses ke listing ini.'},{status:403});
  if(row.category_slug!==d.categorySlug||row.partner_group_id!==d.partnerGroupId)return NextResponse.json({error:'Kategori dan kelompok produk tidak dapat diubah pada revisi listing.'},{status:400});
  if(d.categorySlug==='pedet-sapi'&&(!d.ownerName||!d.ownerWhatsapp||!d.ownerConsent))return NextResponse.json({error:'Identitas dan persetujuan pemilik ternak wajib dilengkapi.'},{status:400});
  if(d.marketplaceShopee&&!validateExternalUrl(d.marketplaceShopee,'shopee'))return NextResponse.json({error:'Tautan Shopee harus berasal dari domain resmi.'},{status:400});
  if(d.marketplaceTokopedia&&!validateExternalUrl(d.marketplaceTokopedia,'tokopedia'))return NextResponse.json({error:'Tautan Tokopedia harus berasal dari domain resmi.'},{status:400});
  const revNo=(db.prepare(`SELECT COALESCE(MAX(revision_no),0)+1 n FROM product_revisions WHERE product_id=?`).get(id) as any).n;
  const revisionId=randomUUID();db.prepare(`INSERT INTO product_revisions (id,product_id,submitted_by,revision_no,status,content_snapshot_json) VALUES (?,?,?,?,?,?)`).run(revisionId,id,user.id,revNo,'pending_review',JSON.stringify(d));
  audit(user.id,'product.revision_submitted','product',id,{revisionId,revisionNo:revNo});
  return NextResponse.json({ok:true,productId:id,revisionId,status:'pending_review'});
 }catch(e:any){return NextResponse.json({error:e?.issues?.[0]?.message||'Gagal mengirim revisi.'},{status:400});}
}
