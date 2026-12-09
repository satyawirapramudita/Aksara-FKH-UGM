import Link from 'next/link';
import { SearchX } from 'lucide-react';
export default function NotFound(){return <main className="min-h-screen bg-ivory grid place-items-center px-5"><div className="card max-w-lg p-10 text-center"><div className="icon-tile mx-auto"><SearchX/></div><h1 className="h2 text-forest-900 mt-5">Halaman tidak ditemukan</h1><p className="text-muted mt-3">Tautan mungkin sudah berubah atau konten yang dicari belum tersedia.</p><Link href="/id" className="btn btn-primary mt-6">Kembali ke beranda</Link></div></main>}
