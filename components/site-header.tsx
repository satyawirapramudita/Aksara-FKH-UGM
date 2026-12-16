'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Search, ArrowUpRight, Sprout } from 'lucide-react';

/**
 * Public site header (Bahasa Indonesia only).
 * Mobile (< lg): Clean topbar with Brand + Hamburger Menu Drawer (matches Figma MP_Menu).
 * Desktop (>= lg): Brand + 4 main links (Home, Kolaborator, Kegiatan, Produk) + Search + Lihat Produk CTA.
 */
export default function SiteHeader({ locale = 'id' }: { locale?: string }) {
  const [open, setOpen] = useState(false);
  const items = [
    ['', 'Home', 'Profil Aksara Peduli, Tujuan & SDGs'],
    ['partners', 'Kolaborator', 'Sedyo Makmur & Sedyo Manunggal'],
    ['activities', 'Kegiatan', 'Dokumentasi Kegiatan Lapangan'],
    ['products', 'Produk', 'Pakan, Inseminator, Tali Medis & Ternak'],
  ];
  const href = (s: string) => `/id${s ? `/${s}` : ''}`;

  return (
    <header className="sticky-header">
      <div className="container h-[64px] lg:h-[76px] flex items-center justify-between gap-3">
        <Link href="/id" className="flex items-center gap-2.5 shrink-0 min-w-0">
          <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-forest-900 text-white grid place-items-center shrink-0">
            <Sprout size={20} />
          </div>
          <div className="leading-tight min-w-0">
            <div className="font-extrabold text-[14px] lg:text-[15px] text-forest-900 truncate">
              Banyurejo Livestock Hub
            </div>
            <div className="text-[9.5px] lg:text-[10px] text-muted font-semibold tracking-wide truncate">
              AKSARA PEDULI • FKH UGM
            </div>
          </div>
        </Link>

        <nav className="desktop-nav hidden lg:flex items-center gap-7">
          {items.map(([s, l]) => (
            <Link key={s} className="nav-link" href={href(s)}>
              {l}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            aria-label="Cari produk"
            href={href('products')}
            className="!hidden lg:!grid w-10 h-10 rounded-full border border-line place-items-center hover:bg-ivory"
          >
            <Search size={18} />
          </Link>
          <Link
            href={href('products')}
            className="btn btn-primary !hidden lg:!inline-flex !min-h-[42px] !py-2 !px-5 whitespace-nowrap"
          >
            Lihat Produk <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setOpen(!open)}
            className="lg:!hidden w-10 h-10 grid place-items-center rounded-xl bg-emerald-50 text-forest-900 border border-line"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-white px-4 py-4 space-y-2 shadow-lg">
          {items.map(([s, l, sub]) => (
            <Link
              key={s}
              onClick={() => setOpen(false)}
              href={href(s)}
              className="block rounded-xl px-3.5 py-2.5 bg-ivory/60 hover:bg-emerald-50 border border-line"
            >
              <div className="font-extrabold text-sm text-forest-900">{l}</div>
              <div className="text-[11px] text-muted">{sub}</div>
            </Link>
          ))}

          <div className="pt-2 space-y-2">
            <Link
              onClick={() => setOpen(false)}
              href={href('products')}
              className="btn btn-primary w-full !min-h-[42px] text-sm"
            >
              Jelajahi Katalog Produk <ArrowUpRight size={15} />
            </Link>
            <div className="grid grid-cols-2 gap-2">
              <Link
                onClick={() => setOpen(false)}
                href="/auth/login"
                className="btn btn-outline w-full !min-h-[38px] !py-1.5 text-xs"
              >
                Portal Penjual
              </Link>
              <Link
                onClick={() => setOpen(false)}
                href="/admin/dashboard"
                className="btn btn-outline w-full !min-h-[38px] !py-1.5 text-xs"
              >
                Portal Admin
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
