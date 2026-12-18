'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  ActivitiesSkeleton,
  ActivityDetailSkeleton,
  PartnersSkeleton,
  ProductCatalogSkeleton,
  ProductDetailSkeleton,
  PublicHomeSkeleton,
} from '@/components/ui/skeleton';
import { triggerCatalogGridSkeleton } from '@/components/catalog-results-shell';

// Code-split portal & auth skeletons so public pages do not bundle them eagerly
const LazyAuthSkeleton = dynamic(
  () => import('@/components/ui/skeleton').then((m) => m.AuthSkeleton),
  { ssr: false }
);
const LazyPortalSkeleton = dynamic(
  () => import('@/components/ui/skeleton').then((m) => m.PortalSkeleton),
  { ssr: false }
);

const ROUTE_TRANSITION_EVENT = 'aksara:route-transition';

/**
 * Triggers the instant route-matched skeleton handoff before a programmatic
 * router.push() / router.replace() navigation.
 * @param targetPath Target destination pathname (e.g. '/seller/dashboard').
 */
export function triggerNavigationSkeleton(targetPath: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(ROUTE_TRANSITION_EVENT, {
      detail: { targetPath },
    })
  );
}

/**
 * Resolves the target route's skeleton layout for instant client-side handoff.
 * @param targetPath Normalized pathname (without query/hash).
 */
function renderTargetSkeleton(targetPath: string) {
  if (targetPath.startsWith('/auth')) {
    return <LazyAuthSkeleton />;
  }
  if (targetPath.startsWith('/seller') || targetPath.startsWith('/admin')) {
    return <LazyPortalSkeleton />;
  }
  if (/^\/(id|en)\/products\/[^/]+/.test(targetPath)) {
    return <ProductDetailSkeleton />;
  }
  if (/^\/(id|en)\/products\/?$/.test(targetPath)) {
    return <ProductCatalogSkeleton />;
  }
  if (/^\/(id|en)\/partners\/?$/.test(targetPath)) {
    return <PartnersSkeleton />;
  }
  if (/^\/(id|en)\/activities\/[^/]+/.test(targetPath)) {
    return <ActivityDetailSkeleton />;
  }
  if (/^\/(id|en)\/activities\/?$/.test(targetPath)) {
    return <ActivitiesSkeleton />;
  }
  return <PublicHomeSkeleton />;
}

/**
 * Global route transition handoff:
 * - Shows an instant top progress bar on any internal navigation.
 * - Shows a route-matched optimistic Skeleton Handoff immediately on pathname change,
 *   eliminating blank wait / frozen UI during server render or dev compilation.
 * - Uses a minimum 50ms handoff window to stay snappy while avoiding harsh flicker.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navState, setNavState] = useState<{
    active: boolean;
    targetPath: string | null;
    showSkeleton: boolean;
  }>({ active: false, targetPath: null, showSkeleton: false });

  const startedAtRef = useRef<number>(0);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!navState.active) return;

    const elapsed = Date.now() - startedAtRef.current;
    const minHandoffMs = navState.showSkeleton ? 50 : 0;
    const remaining = Math.max(0, minHandoffMs - elapsed);

    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => {
      setNavState({ active: false, targetPath: null, showSkeleton: false });
      if (safetyTimerRef.current) {
        clearTimeout(safetyTimerRef.current);
        safetyTimerRef.current = null;
      }
    }, remaining);

    return () => {
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, [pathname, searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest('a');
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('http://') ||
        rawHref.startsWith('https://') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(rawHref, window.location.origin);
      } catch {
        return;
      }
      if (nextUrl.origin !== window.location.origin) return;

      const currentFull = `${pathname}${window.location.search}`;
      const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
      if (nextFull === currentFull) return;

      const isSameCatalogPage =
        nextUrl.pathname === pathname && /^\/(id|en)\/products\/?$/.test(pathname);

      startedAtRef.current = Date.now();
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

      if (isSameCatalogPage) {
        triggerCatalogGridSkeleton(nextUrl.searchParams.get('category'));
        setNavState({
          active: true,
          targetPath: nextUrl.pathname,
          showSkeleton: false,
        });
      } else {
        setNavState({
          active: true,
          targetPath: nextUrl.pathname,
          showSkeleton: true,
        });
      }

      // Safety cleanup if navigation is aborted/cancelled
      safetyTimerRef.current = setTimeout(() => {
        setNavState({ active: false, targetPath: null, showSkeleton: false });
      }, 12000);
    }

    function handleFormSubmit(e: SubmitEvent) {
      const form = e.target as HTMLFormElement | null;
      // Only intercept explicit HTML GET navigation forms (e.g. catalog search/filter),
      // never React client-side POST/onSubmit forms whose default DOM method is "get".
      if (!form || form.getAttribute('method')?.toLowerCase() !== 'get') return;
      const rawAction = form.getAttribute('action') || pathname;
      let nextPath = pathname;
      try {
        nextPath = new URL(rawAction, window.location.origin).pathname;
      } catch {
        return;
      }
      const isSameCatalogPage =
        nextPath === pathname && /^\/(id|en)\/products\/?$/.test(pathname);

      startedAtRef.current = Date.now();
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

      if (isSameCatalogPage) {
        triggerCatalogGridSkeleton();
        setNavState({
          active: true,
          targetPath: nextPath,
          showSkeleton: false,
        });
      } else {
        setNavState({
          active: true,
          targetPath: nextPath,
          showSkeleton: true,
        });
      }

      safetyTimerRef.current = setTimeout(() => {
        setNavState({ active: false, targetPath: null, showSkeleton: false });
      }, 12000);
    }

    function handleProgrammatic(e: Event) {
      const custom = e as CustomEvent<{ targetPath?: string }>;
      const raw = custom.detail?.targetPath;
      if (!raw) return;
      let nextUrl: URL;
      try {
        nextUrl = new URL(raw, window.location.origin);
      } catch {
        return;
      }
      const currentFull = `${pathname}${window.location.search}`;
      const nextFull = `${nextUrl.pathname}${nextUrl.search}`;
      if (nextFull === currentFull) return;

      const isSameCatalogPage =
        nextUrl.pathname === pathname && /^\/(id|en)\/products\/?$/.test(pathname);

      startedAtRef.current = Date.now();
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);

      if (isSameCatalogPage) {
        triggerCatalogGridSkeleton(nextUrl.searchParams.get('category'));
        setNavState({
          active: true,
          targetPath: nextUrl.pathname,
          showSkeleton: false,
        });
      } else {
        setNavState({
          active: true,
          targetPath: nextUrl.pathname,
          showSkeleton: true,
        });
      }

      safetyTimerRef.current = setTimeout(() => {
        setNavState({ active: false, targetPath: null, showSkeleton: false });
      }, 12000);
    }

    document.addEventListener('click', handleClick, true);
    document.addEventListener('submit', handleFormSubmit, true);
    window.addEventListener(ROUTE_TRANSITION_EVENT, handleProgrammatic);
    return () => {
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('submit', handleFormSubmit, true);
      window.removeEventListener(ROUTE_TRANSITION_EVENT, handleProgrammatic);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    };
  }, [pathname]);

  if (!navState.active) return null;

  const isAuthOrigin = pathname?.startsWith('/auth');
  const isFromPortal = pathname?.startsWith('/seller') || pathname?.startsWith('/admin');
  const isToPortal = navState.targetPath?.startsWith('/seller') || navState.targetPath?.startsWith('/admin');
  const isPortalTransition = isFromPortal && isToPortal;
  const isPublicTransition =
    !isFromPortal &&
    !isAuthOrigin &&
    !isToPortal &&
    !navState.targetPath?.startsWith('/auth');

  // Keep the real top header completely static when transitioning within the same portal
  const offsetTopClass =
    isPublicTransition || isPortalTransition
      ? 'top-[64px] lg:top-[76px]'
      : 'top-0';

  // On Desktop Seller/Admin portals, keep the 260px left sidebar completely static
  const offsetHorizontalClass = isPortalTransition ? 'left-0 lg:left-[260px] right-0' : 'inset-x-0';

  // On mobile Seller/Admin portals, also keep the fixed bottom nav bar visible & static
  const offsetBottomClass = isPortalTransition ? 'bottom-[60px] lg:bottom-0' : 'bottom-0';

  return (
    <>
      <div
        role="progressbar"
        aria-label="Memuat halaman"
        className="fixed top-0 inset-x-0 z-[100] h-1 bg-forest-100 overflow-hidden"
      >
        <div className="h-full w-2/3 bg-gradient-to-r from-forest-800 via-harvest to-forest-800 animate-pulse" />
      </div>

      {navState.showSkeleton && navState.targetPath && (
        <div
          aria-busy="true"
          aria-label="Transisi halaman"
          className={`fixed ${offsetHorizontalClass} ${offsetTopClass} ${offsetBottomClass} z-[90] bg-ivory overflow-hidden pointer-events-auto`}
        >
          {renderTargetSkeleton(navState.targetPath)}
        </div>
      )}
    </>
  );
}
