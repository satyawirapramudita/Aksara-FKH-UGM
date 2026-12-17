'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { triggerNavigationSkeleton } from '@/components/ui/navigation-progress';

/**
 * Portal logout button with instant skeleton handoff to /auth/login.
 */
export default function LogoutButton() {
  const router = useRouter();

  async function out() {
    await fetch('/api/auth/logout', { method: 'POST' });
    triggerNavigationSkeleton('/auth/login');
    router.push('/auth/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={out}
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white hover:bg-ivory px-3 py-1.5 text-xs font-bold text-ink whitespace-nowrap transition shrink-0"
    >
      <LogOut size={14} /> Keluar
    </button>
  );
}
