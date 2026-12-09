'use client';
import { useEffect } from 'react';
export default function Error({error,reset}:{error:Error & {digest?:string};reset:()=>void}){
  useEffect(()=>{console.error('Application error:',error)},[error]);
  return <main className="min-h-screen bg-ivory grid place-items-center px-5"><div className="card max-w-lg p-10 text-center"><div className="pill pill-yellow">Terjadi kendala</div><h1 className="h2 text-forest-900 mt-4">Halaman belum dapat dimuat</h1><p className="text-muted mt-3">Coba muat ulang. Jika masalah berulang, hubungi administrator dan sertakan waktu kejadian.</p><button className="btn btn-primary mt-6" onClick={()=>reset()}>Coba lagi</button></div></main>
}
