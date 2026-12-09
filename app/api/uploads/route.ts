import { NextRequest,NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { S3Client,PutObjectCommand } from '@aws-sdk/client-s3';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 const user=await requireRole(['seller','admin','super_admin']);if(!user)return NextResponse.json({error:'Akses ditolak.'},{status:403});
 try{
  const form=await req.formData();const file=form.get('file');if(!(file instanceof File))return NextResponse.json({error:'File tidak ditemukan.'},{status:400});
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))return NextResponse.json({error:'Format file harus JPG, PNG, atau WebP.'},{status:415});
  if(file.size>10*1024*1024)return NextResponse.json({error:'Ukuran gambar maksimal 10 MB.'},{status:413});
  const buffer=Buffer.from(await file.arrayBuffer());const output=await sharp(buffer).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const filename=`${randomUUID()}.webp`;
  if(process.env.R2_ACCOUNT_ID&&process.env.R2_ACCESS_KEY_ID&&process.env.R2_SECRET_ACCESS_KEY&&process.env.R2_BUCKET_NAME&&process.env.R2_PUBLIC_BASE_URL){
   const client=new S3Client({region:'auto',endpoint:`https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,credentials:{accessKeyId:process.env.R2_ACCESS_KEY_ID,secretAccessKey:process.env.R2_SECRET_ACCESS_KEY}});
   await client.send(new PutObjectCommand({Bucket:process.env.R2_BUCKET_NAME,Key:`products/${filename}`,Body:output,ContentType:'image/webp',CacheControl:'public, max-age=31536000, immutable'}));
   return NextResponse.json({ok:true,url:`${process.env.R2_PUBLIC_BASE_URL.replace(/\/$/,'')}/products/${filename}`,sizeBytes:output.length,format:'webp',storage:'r2'});
  }
  const dir=path.join(process.cwd(),'public','uploads');await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,filename),output);
  return NextResponse.json({ok:true,url:`/uploads/${filename}`,sizeBytes:output.length,format:'webp',storage:'local'});
 }catch{return NextResponse.json({error:'Gagal memproses atau menyimpan gambar.'},{status:500});}
}
