'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Search, ArrowUpRight, Sprout } from 'lucide-react';
export default function SiteHeader({locale='id'}:{locale?:string}){
 const [open,setOpen]=useState(false);const en=locale==='en';const items=[['program',en?'Program':'Program'],['partners',en?'Partners':'Kelompok Ternak'],['products',en?'Products':'Katalog Produk'],['research',en?'Innovation':'Inovasi'],['activities',en?'Stories':'Kegiatan']];
 const href=(s:string)=>`/${locale}${s?`/${s}`:''}`;
 return <header className="sticky-header"><div className="container h-[76px] flex items-center justify-between gap-5">
  <Link href={`/${locale}`} className="flex items-center gap-3 shrink-0"><div className="w-10 h-10 rounded-xl bg-forest-900 text-white grid place-items-center"><Sprout size={22}/></div><div className="leading-tight"><div className="font-extrabold text-[15px] text-forest-900">Banyurejo Livestock Hub</div><div className="text-[10px] text-muted font-semibold tracking-wide">AKSARA PEDULI • FKH UGM</div></div></Link>
  <nav className="desktop-nav flex items-center gap-7">{items.map(([s,l])=><Link key={s} className="nav-link" href={href(s)}>{l}</Link>)}</nav>
  <div className="flex items-center gap-2"><div className="rounded-full border border-line p-1 flex text-[11px] font-extrabold"><Link className={`px-2 py-1 rounded-full ${!en?'bg-forest-900 text-white':'text-muted'}`} href="/id">ID</Link><Link className={`px-2 py-1 rounded-full ${en?'bg-forest-900 text-white':'text-muted'}`} href="/en">EN</Link></div><Link aria-label="Cari produk" href={href('products')} className="w-10 h-10 rounded-full border border-line grid place-items-center hover:bg-ivory"><Search size={18}/></Link><Link href={href('products')} className="btn btn-primary hidden sm:inline-flex !min-h-[42px] !py-2 !px-5">{en?'Explore products':'Lihat Produk'} <ArrowUpRight size={15}/></Link><button aria-label="Buka menu" onClick={()=>setOpen(!open)} className="mobile-menu w-10 h-10 grid place-items-center rounded-full border border-line">{open?<X/>:<Menu/>}</button></div>
 </div>{open&&<div className="mobile-menu border-t border-line bg-white px-5 py-4">{items.map(([s,l])=><Link onClick={()=>setOpen(false)} className="block py-3 font-bold text-sm border-b border-line" href={href(s)} key={s}>{l}</Link>)}<Link onClick={()=>setOpen(false)} href="/auth/login" className="block py-3 font-bold text-sm">Portal Peternak</Link></div>}</header>
}
