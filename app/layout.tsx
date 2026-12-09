import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'Banyurejo Livestock Hub | Aksara Peduli FKH UGM',description:'Etalase riset, profil kelompok ternak, dan katalog pemasaran digital dari Kalurahan Banyurejo, Sleman.',applicationName:'Banyurejo Livestock Hub'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>;}
