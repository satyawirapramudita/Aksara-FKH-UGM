import { NextRequest, NextResponse } from 'next/server';
import { getSession, requireRole } from '@/lib/auth';
import { getDb, audit } from '@/lib/db';
import { publicProducts } from '@/lib/queries';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { slugify, isValidIndonesianPhone, normalizeIndonesianPhone, validateExternalUrl } from '@/lib/utils';

export async function GET(req:NextRequest){
 const sp=req.nextUrl.searchParams;
 return NextResponse.json({products:publicProducts({q:sp.get('q')||undefined,category:sp.get('category')||undefined,group:sp.get('group')||undefined,availability:sp.get('availability')||undefined,locale:sp.get('locale')||'id'})});
}
const productSchema=z.object({categorySlug:z.enum(['pedet-sapi','complete-feed','tali-medis','alat-deteksi-estrus-ib']),partnerGroupId:z.string(),titleId:z.string().min(5).max(150),descriptionId:z.string().min(10).max(3000),priceAmount:z.number().int().positive().nullable().optional(),priceType:z.enum(['fixed','negotiable','contact_for_quote']).default('contact_for_quote'),cattleCode:z.string().optional(),breed:z.string().optional(),sex:z.enum(['Jantan','Betina']).optional(),ageMonths:z.number().int().min(0).max(240).optional(),bodyWeightKg:z.number().positive().optional(),healthSummary:z.string().max(1000).optional(),reproductiveSummary:z.string().max(1000).optional(),ownerName:z.string().optional(),ownerWhatsapp:z.string().min(9).max(16).refine(isValidIndonesianPhone,'Nomor WhatsApp harus berupa nomor Indonesia yang valid.').optional(),ownerConsent:z.boolean().optional(),netWeightKg:z.number().positive().optional(),ingredients:z.string().optional(),nutrition:z.string().optional(),targetLivestock:z.string().optional(),feedingInstructions:z.string().optional(),storageInstructions:z.string().optional(),marketplaceShopee:z.string().url().optional().or(z.literal('')),marketplaceTokopedia:z.string().url().optional().or(z.literal('')),mediaUrls:z.array(z.string().max(2048)).max(8).optional()});
export async function POST(req:NextRequest){
 const user=await requireRole(['seller','admin','super_admin']); if(!user) return NextResponse.json({error:'Akses ditolak.'},{status:403});
 try{
  const parsed=productSchema.parse(await req.json()); const d={...parsed,ownerWhatsapp:parsed.ownerWhatsapp?normalizeIndonesianPhone(parsed.ownerWhatsapp):undefined}; const db=getDb();
  const group=db.prepare(`SELECT id FROM partner_groups WHERE id=?`).get(d.partnerGroupId) as any;
  if(!group || (user.role==='seller' && user.partnerGroupId!==d.partnerGroupId)) return NextResponse.json({error:'Kelompok tidak sesuai dengan akun.'},{status:403});
  if(d.categorySlug==='pedet-sapi' && (!d.ownerName || !d.ownerWhatsapp || !d.ownerConsent)) return NextResponse.json({error:'Identitas dan persetujuan pemilik ternak wajib dilengkapi.'},{status:400});
  if(d.marketplaceShopee && !validateExternalUrl(d.marketplaceShopee,'shopee')) return NextResponse.json({error:'Tautan Shopee harus berasal dari domain resmi.'},{status:400});
  if(d.marketplaceTokopedia && !validateExternalUrl(d.marketplaceTokopedia,'tokopedia')) return NextResponse.json({error:'Tautan Tokopedia harus berasal dari domain resmi.'},{status:400});
  const category=db.prepare(`SELECT id,commercialization_required FROM categories WHERE slug=? AND is_active=1`).get(d.categorySlug) as any;
  if(!category) return NextResponse.json({error:'Kategori tidak tersedia.'},{status:400});
  if(category.commercialization_required && user.role==='seller') return NextResponse.json({error:'Kategori teknologi penelitian hanya dapat dikelola admin setelah persetujuan komersialisasi.'},{status:403});
  const productId=randomUUID(); const slug=`${slugify(d.titleId)}-${productId.slice(0,6)}`;
  let ownerId:string|null=null;
  if(d.categorySlug==='pedet-sapi'){
   ownerId=randomUUID();
   db.prepare(`INSERT INTO owner_profiles (id,display_name,partner_group_id,whatsapp_number,consent_status,verification_status,created_by) VALUES (?,?,?,?,?,?,?)`).run(ownerId,d.ownerName,d.partnerGroupId,d.ownerWhatsapp,'granted','pending',user.id);
  }
  const snapshot={...d};
  db.prepare(`INSERT INTO products (id,slug,category_id,partner_group_id,created_by,owner_profile_id,title_id,description_id,price_amount_idr,price_type,moderation_status,availability_status,commercialization_status,is_demo,public_visibility, cattle_code,breed,sex,age_months,body_weight_kg,health_summary_public,reproductive_summary_public,net_weight_kg,ingredients_public,nutrition_highlights_public,target_livestock,feeding_instructions_public,storage_instructions_public) VALUES (?,?,?,?,?,?,?,?,?,?, 'pending_review','available',?,0,0,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
   .run(productId,slug,category.id,d.partnerGroupId,user.id,ownerId,d.titleId,d.descriptionId,d.priceAmount??null,d.priceType,category.commercialization_required?'pending_approval':'not_applicable',d.cattleCode||null,d.breed||null,d.sex||null,d.ageMonths??null,d.bodyWeightKg??null,d.healthSummary||null,d.reproductiveSummary||null,d.netWeightKg??null,d.ingredients||null,d.nutrition||null,d.targetLivestock||null,d.feedingInstructions||null,d.storageInstructions||null);
  const mediaUrls=d.mediaUrls||[]; const insertMedia=db.prepare(`INSERT INTO product_media (id,product_id,url,alt_text,sort_order) VALUES (?,?,?,?,?)`); mediaUrls.forEach((url,i)=>insertMedia.run(randomUUID(),productId,url,d.titleId,i));
  if(d.marketplaceShopee){ db.prepare(`INSERT INTO marketplace_links (id,product_id,channel,destination_url,is_active) VALUES (?,?,?,?,1)`).run(randomUUID(),productId,'shopee',d.marketplaceShopee); }
  if(d.marketplaceTokopedia){ db.prepare(`INSERT INTO marketplace_links (id,product_id,channel,destination_url,is_active) VALUES (?,?,?,?,1)`).run(randomUUID(),productId,'tokopedia',d.marketplaceTokopedia); }
  const revisionId=randomUUID();
  db.prepare(`INSERT INTO product_revisions (id,product_id,submitted_by,revision_no,status,content_snapshot_json) VALUES (?,?,?,?,?,?)`).run(revisionId,productId,user.id,1,'pending_review',JSON.stringify(snapshot));
  audit(user.id,'product.submitted','product',productId,{category:d.categorySlug});
  return NextResponse.json({ok:true,productId,revisionId,status:'pending_review'} ,{status:201});
 }catch(e:any){return NextResponse.json({error:e?.issues?.[0]?.message||'Gagal mengirim produk.'},{status:400});}
}
