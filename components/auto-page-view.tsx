'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function AutoPageView() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/seller') || pathname.startsWith('/auth')) return;
    try {
      const storageKey = 'banyurejo_visitor';
      let visitor = window.localStorage.getItem(storageKey);
      if (!visitor) {
        visitor = window.crypto.randomUUID();
        window.localStorage.setItem(storageKey, visitor);
      }
      const locale = pathname.startsWith('/en') ? 'en' : 'id';
      void fetch('/api/telemetry/page-view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname.slice(0, 300), locale, visitor }),
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      // Analytics is best-effort and must never block page navigation.
    }
  }, [pathname]);
  return null;
}
