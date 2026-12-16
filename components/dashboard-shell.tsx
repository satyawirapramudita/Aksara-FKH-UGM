import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  UserRound,
  Users,
  ChartNoAxesColumn,
  Activity,
  FileText,
  ShieldCheck,
  Newspaper,
} from 'lucide-react';
import LogoutButton from './logout-button';

const sellerLinks = [
  ['/seller/dashboard', 'Ringkasan', LayoutDashboard],
  ['/seller/products', 'Daftar Ternak', Package],
  ['/seller/products/new', 'Tambah Ternak', PlusCircle],
  ['/seller/profile', 'Profil & Kontak', UserRound],
] as const;

const adminBaseLinks = [
  ['/admin/dashboard', 'Ringkasan', LayoutDashboard],
  ['/admin/reviews', 'Kelola Produk', Package],
  ['/admin/sellers', 'Kelola Penjual', Users],
  ['/admin/analytics', 'Analitik', ChartNoAxesColumn],
  ['/admin/health', 'Kesehatan Sistem', Activity],
] as const;

/**
 * Shared shell for Seller Portal, Admin Portal, and Super Admin Portal.
 * Renders responsive topbar, desktop sidebar, and mobile bottom navigation.
 */
export default function DashboardShell({
  children,
  user,
  active,
  mode = 'seller',
}: {
  children: React.ReactNode;
  user: any;
  active: string;
  mode?: 'seller' | 'admin';
}) {
  const adminLinks =
    user?.role === 'super_admin'
      ? [
          ...adminBaseLinks.slice(0, 3),
          ['/admin/activities', 'Kelola Kegiatan', Newspaper] as const,
          ['/admin/cms', 'CMS Visibilitas', FileText] as const,
          ...adminBaseLinks.slice(3),
        ]
      : adminBaseLinks;

  const links = mode === 'admin' ? adminLinks : sellerLinks;
  const mobileLinks =
    mode === 'admin'
      ? [adminBaseLinks[0], adminBaseLinks[1], adminBaseLinks[2], adminBaseLinks[3]]
      : sellerLinks;

  return (
    <div className="min-h-screen">
      <header className="h-[64px] lg:h-[76px] border-b border-line bg-white flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
        <Link href="/id" className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 lg:w-10 lg:h-10 bg-forest-900 text-white rounded-xl grid place-items-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-sm lg:text-base text-forest-900 truncate">
              Banyurejo Livestock Hub
            </div>
            <div className="text-[9.5px] lg:text-[10px] tracking-wide text-muted font-bold truncate">
              {mode === 'admin'
                ? user?.role === 'super_admin'
                  ? 'SUPER ADMIN PORTAL • AKSARA FKH'
                  : 'ADMIN PORTAL • AKSARA FKH'
                : 'PORTAL PENJUAL • AKSARA FKH'}
            </div>
          </div>
        </Link>
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:block text-right">
            <div className="text-sm font-extrabold">{user.displayName}</div>
            <div className="text-xs text-muted">
              {user.role === 'super_admin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Peternak'}
            </div>
          </div>
          <LogoutButton />
        </div>
      </header>

      <div className="dashboard-shell">
        <aside className="dash-side">
          <div className="eyebrow px-3 mb-3">
            {mode === 'admin' ? 'MENU UTAMA ADMIN' : 'MENU PENJUAL'}
          </div>
          {links.map(([href, label, Icon]) => (
            <Link key={href} href={href} className={`dash-nav ${active === href ? 'dash-nav-active' : ''}`}>
              <Icon size={17} />
              {label}
            </Link>
          ))}
          <div className="border-t border-line mt-6 pt-5">
            <Link href="/id" className="dash-nav">
              ← Kembali ke website
            </Link>
          </div>
        </aside>
        <main className="dash-main pb-24 lg:pb-10">{children}</main>
      </div>

      <nav className="mobile-bottom" aria-label="Navigasi bawah">
        {mobileLinks.map(([href, label, Icon]) => (
          <Link className={active === href ? 'active' : ''} key={href} href={href}>
            <Icon size={19} />
            <span>{label.replace('Kelola ', '').replace('Daftar ', '').replace(' & Kontak', '')}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
