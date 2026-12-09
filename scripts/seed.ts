import './load-env';
import bcrypt from 'bcryptjs';
import { getDb } from '../lib/db';
import { randomUUID } from 'node:crypto';
const db = getDb();
const now = new Date().toISOString();
const groups = [
  { id:'group-sedyo-makmur', slug:'sedyo-makmur', name_id:'Kelompok Ternak Sedyo Makmur', name_en:'Sedyo Makmur Livestock Group', location:'Padukuhan Ngelengis, Kalurahan Banyurejo, Kapanewon Tempel, Sleman', desc_id:'Kelompok ternak yang berfokus pada pemeliharaan dan pembibitan sapi. Data anggota dan populasi pada halaman ini perlu dikonfirmasi kembali oleh pengurus sebelum dipublikasikan.', desc_en:'A livestock group focused on cattle care and breeding. Member and population figures must be reconfirmed by the group before publication.', members:24, active:2019 },
  { id:'group-sedyo-manunggal', slug:'sedyo-manunggal', name_id:'Kelompok Ternak Sedyo Manunggal', name_en:'Sedyo Manunggal Livestock Group', location:'Kalurahan Banyurejo, Kapanewon Tempel, Sleman', desc_id:'Kelompok ternak yang berfokus pada pemeliharaan dan penggemukan sapi potong. Informasi operasional terkini perlu dikonfirmasi oleh pengurus.', desc_en:'A livestock group focused on beef cattle care and fattening. Current operational information must be confirmed by the group.', members:30, active:2020 },
  { id:'group-banyurejo', slug:'pemerintah-kalurahan-banyurejo', name_id:'Pemerintah Kalurahan Banyurejo', name_en:'Banyurejo Village Government', location:'Kalurahan Banyurejo, Kapanewon Tempel, Sleman', desc_id:'Mitra pemerintah yang mendukung koordinasi dan keberlanjutan program.', desc_en:'Government partner supporting program coordination and sustainability.', members:null, active:null }
];
const insGroup = db.prepare(`INSERT OR IGNORE INTO partner_groups (id,slug,name_id,name_en,kind,location,description_id,description_en,member_count,active_since) VALUES (@id,@slug,@name_id,@name_en,@kind,@location,@desc_id,@desc_en,@members,@active)`);
for (const g of groups) insGroup.run({...g,kind:g.id==='group-banyurejo'?'institution':'farmer_group'});
const insCategory = db.prepare(`INSERT OR IGNORE INTO categories (id,slug,name_id,name_en,sort_order,is_active,commercialization_required) VALUES (?,?,?,?,?,?,?)`);
[
  ['cat-cattle','pedet-sapi','Pedet / Sapi','Calves / Cattle',1,1,0],
  ['cat-feed','complete-feed','Complete Feed','Complete Feed',2,1,0],
  ['cat-tali','tali-medis','Tali Medis','Dystocia Aid',3,1,1],
  ['cat-estrus','alat-deteksi-estrus-ib','Alat Bantu Deteksi Estrus & IB','Estrus Detection & AI Aid',4,1,1]
].forEach(x=>insCategory.run(...x));
const userInsert = db.prepare(`INSERT OR IGNORE INTO users (id,email,password_hash,display_name,role,account_status,partner_group_id,preferred_locale) VALUES (?,?,?,?,?,?,?,?)`);
const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@banyurejo.local';
const sellerEmail = process.env.DEFAULT_SELLER_EMAIL || 'seller@banyurejo.local';
const adminId = 'user-demo-admin';
const sellerId = 'user-demo-seller';
userInsert.run(adminId,adminEmail,bcrypt.hashSync(process.env.DEFAULT_ADMIN_PASSWORD || 'DemoAdmin123!',10),'Administrator Demo','admin','active',null,'id');
userInsert.run(sellerId,sellerEmail,bcrypt.hashSync(process.env.DEFAULT_SELLER_PASSWORD || 'DemoSeller123!',10),'Peternak Demo','seller','active','group-sedyo-makmur','id');
userInsert.run('user-demo-superadmin','root@banyurejo.local',bcrypt.hashSync('DemoRoot123!',10),'Super Administrator Demo','super_admin','active',null,'id');
userInsert.run('user-demo-pending','pending@banyurejo.local',bcrypt.hashSync('DemoPending123!',10),'Calon Penjual Demo','pending_seller','pending',null,'id');

const ownerId = 'owner-demo';
db.prepare(`INSERT OR IGNORE INTO owner_profiles (id,display_name,partner_group_id,whatsapp_number,barn_patch_reference,consent_status,verification_status,created_by) VALUES (?,?,?,?,?,?,?,?)`)
  .run(ownerId,'Pemilik Demo','group-sedyo-makmur',null,'Belum dikonfirmasi','pending','pending',sellerId);
const products = [
  {id:'prod-demo-calf',slug:'pedet-contoh-data-demo',cat:'cat-cattle',group:'group-sedyo-makmur',title:'Pedet Sapi — Contoh Listing Demo',title_en:'Demo Calf Listing',desc:'Ini adalah data demonstrasi untuk memperlihatkan bentuk katalog. Bukan ternak aktual dan tidak tersedia untuk transaksi. Lengkapi identitas, umur, bobot, kondisi kesehatan, foto, dan persetujuan pemilik sebelum listing dipublikasikan.',desc_en:'Demonstration listing only. This is not an actual calf and is not available for purchase. Verify animal identity, age, weight, health details, photos, and owner consent before publication.',status:'published',availability:'available',commercial:'not_applicable',featured:1,demo:1,code:'DEMO-SM-001',breed:null,sex:null,age:null,weight:null,owner:ownerId},
  {id:'prod-demo-feed',slug:'complete-feed-contoh-data-demo',cat:'cat-feed',group:'group-sedyo-manunggal',title:'Complete Feed — Contoh Listing Demo',title_en:'Complete Feed — Demo Listing',desc:'Contoh tampilan katalog pakan. Spesifikasi komposisi, kandungan nutrisi, berat kemasan, harga, stok, dan tautan marketplace harus diisi dan diverifikasi oleh tim sebelum dipasarkan.',desc_en:'Sample feed catalogue entry. Ingredients, nutrition, pack weight, price, stock, and marketplace links must be completed and verified before sale.',status:'published',availability:'out_of_stock',commercial:'not_applicable',featured:1,demo:1,code:null,breed:null,sex:null,age:null,weight:null,owner:null},
  {id:'prod-tali-showcase',slug:'tali-medis-penanganan-distokia',cat:'cat-tali',group:'group-sedyo-makmur',title:'Tali Medis Penanganan Distokia',title_en:'Tali Medis Dystocia Aid',desc:'Showcase teknologi hasil penelitian. Paten Indonesia IDP000089008 B. Informasi komersialisasi belum disetujui untuk MVP; tombol pembelian dinonaktifkan sampai ada persetujuan tertulis.',desc_en:'Research innovation showcase. Indonesian Patent IDP000089008 B. Commercial availability has not been approved; purchase actions remain disabled pending written authorization.',status:'published',availability:'out_of_stock',commercial:'pending_approval',featured:0,demo:0,code:null,breed:null,sex:null,age:null,weight:null,owner:null},
  {id:'prod-estrus-showcase',slug:'alat-bantu-deteksi-estrus-dan-ib',cat:'cat-estrus',group:'group-sedyo-manunggal',title:'Alat Bantu Deteksi Estrus dan Inseminasi Buatan',title_en:'Estrus Detection and Artificial Insemination Aid',desc:'Showcase teknologi hasil penelitian yang diadaptasikan untuk sapi. Paten Sederhana IDS000008279. Pre-order dinonaktifkan sampai status komersialisasi, lead time, dukungan operator, dan kontak resmi disetujui.',desc_en:'Research innovation showcase adapted for cattle. Simple Patent IDS000008279. Pre-orders remain disabled pending commercial approval, lead time, operator support, and an official contact.',status:'published',availability:'preorder_closed',commercial:'pending_approval',featured:0,demo:0,code:null,breed:null,sex:null,age:null,weight:null,owner:null}
];
const insProduct = db.prepare(`INSERT OR IGNORE INTO products (id,slug,category_id,partner_group_id,created_by,owner_profile_id,title_id,description_id,title_en,description_en,moderation_status,availability_status,commercialization_status,is_featured,is_demo,public_visibility,cattle_code,breed,sex,age_months,body_weight_kg,price_type,patent_number,patent_holder,technical_summary_public,safety_note,created_at,published_at) VALUES (@id,@slug,@cat,@group,@created_by,@owner,@title,@desc,@title_en,@desc_en,@status,@availability,@commercial,@featured,@demo,1,@code,@breed,@sex,@age,@weight,'contact_for_quote',@patent,'Universitas Gadjah Mada',@summary,@safety,@created_at,@published_at)`);
for (const p of products) {
  const patent = p.id==='prod-tali-showcase'?'IDP000089008 B':p.id==='prod-estrus-showcase'?'IDS000008279':null;
  insProduct.run({...p,demo:p.demo?1:0,owner:p.owner||null,patent,summary:p.desc,safety:p.id.includes('showcase')?'Informasi ini bukan panduan tindakan veteriner. Penggunaan harus mengikuti SOP dan supervisi tenaga kompeten.':null,created_by:adminId,created_at:now,published_at:now});
}
const media = db.prepare(`INSERT OR IGNORE INTO product_media (id,product_id,url,alt_text,sort_order) VALUES (?,?,?,?,?)`);
media.run('media-calf','prod-demo-calf','https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=1200&q=80','Ilustrasi sapi muda — gambar contoh, bukan foto ternak aktual',0);
media.run('media-feed','prod-demo-feed','https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=1200&q=80','Ilustrasi pakan ternak — gambar contoh',0);
media.run('media-tali','prod-tali-showcase','https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80','Ilustrasi aktivitas peternakan — bukan foto alat aktual',0);
media.run('media-estrus','prod-estrus-showcase','https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=1200&q=80','Ilustrasi aktivitas peternakan — bukan foto alat aktual',0);

const insActivity = db.prepare(`INSERT OR IGNORE INTO activities (id,partner_group_id,slug,title_id,title_en,summary_id,summary_en,body_id,image_url,event_date,is_published) VALUES (?,?,?,?,?,?,?,?,?,?,1)`);
insActivity.run('activity-1','group-sedyo-makmur','pendampingan-peternakan','Pendampingan Kelompok Ternak','Livestock Group Assistance','Dokumentasi kegiatan Aksara Peduli akan ditambahkan setelah foto dan keterangan diverifikasi.','Aksara Peduli activity documentation will be added after photos and captions are verified.','Gunakan halaman ini untuk mengarsipkan pelatihan, pendampingan, dan kegiatan lapangan yang sudah mendapat izin publikasi.',null,null);

const settings = [
  ['site_name','Banyurejo Livestock Hub',0],['public_contact_whatsapp','',1],['professor_preorder_whatsapp','',1],['commercial_tali_medis','false',0],['commercial_estrus_device','false',0],['google_oauth_enabled','false',0]
];
const insSetting = db.prepare(`INSERT OR IGNORE INTO system_settings (setting_key,setting_value,is_sensitive) VALUES (?,?,?)`);
settings.forEach(s=>insSetting.run(...s));
console.log('Seed complete. Demo accounts:');
console.log(`Admin: ${adminEmail} / ${process.env.DEFAULT_ADMIN_PASSWORD || 'DemoAdmin123!'}`);
console.log(`Seller: ${sellerEmail} / ${process.env.DEFAULT_SELLER_PASSWORD || 'DemoSeller123!'}`);
console.log('Super admin: root@banyurejo.local / DemoRoot123!');
console.log('Pending seller: pending@banyurejo.local / DemoPending123!');
