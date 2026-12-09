'use client';import { useRouter } from 'next/navigation';import { LogOut } from 'lucide-react';
export default function LogoutButton(){const router=useRouter();async function out(){await fetch('/api/auth/logout',{method:'POST'});router.push('/auth/login');router.refresh();}return <button onClick={out} className="dash-nav w-full"><LogOut size={17}/> Keluar</button>}
