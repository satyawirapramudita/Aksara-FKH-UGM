import React from 'react';

/**
 * Base shimmer skeleton block used across all route handoff skeletons.
 */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-xl ${className}`} />;
}

/**
 * Public Header Skeleton placeholder.
 */
export function PublicHeaderSkeleton() {
  return (
    <div className="sticky top-0 z-30 h-[64px] lg:h-[76px] bg-white/95 border-b border-line">
      <div className="container-page h-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-36 rounded-md" />
            <Skeleton className="h-2.5 w-24 rounded-md" />
          </div>
        </div>
        <div className="hidden lg:flex items-center gap-7">
          <Skeleton className="h-3.5 w-12 rounded-md" />
          <Skeleton className="h-3.5 w-20 rounded-md" />
          <Skeleton className="h-3.5 w-16 rounded-md" />
          <Skeleton className="h-3.5 w-14 rounded-md" />
        </div>
        <Skeleton className="h-10 w-10 lg:w-32 rounded-xl" />
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Public Home (/id) — content area only (header stays static).
 */
export function PublicHomeSkeleton() {
  return (
    <div className="min-h-screen bg-ivory">
      <div className="bg-forest-900/90 py-16 sm:py-24">
        <div className="container-page space-y-5">
          <Skeleton className="h-6 w-56 rounded-full opacity-35" />
          <Skeleton className="h-12 w-full max-w-2xl opacity-35" />
          <Skeleton className="h-5 w-full max-w-xl opacity-25" />
          <div className="flex gap-3 pt-3">
            <Skeleton className="h-11 w-40 opacity-35" />
            <Skeleton className="h-11 w-40 opacity-25" />
          </div>
        </div>
      </div>
      <div className="bg-harvest/50 py-5">
        <div className="container-page grid sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl bg-white/70" />
          ))}
        </div>
      </div>
      <div className="container-page py-14 space-y-6">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-20 w-full" />
          </div>
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Public Product Catalog (/id/products) — content area only.
 */
export function ProductCatalogSkeleton() {
  return (
    <div className="min-h-screen bg-ivory">
      <div className="bg-forest-900/90 py-8 lg:py-12">
        <div className="container-page space-y-3">
          <Skeleton className="h-3.5 w-48 opacity-30" />
          <Skeleton className="h-9 w-80 max-w-full opacity-35" />
          <Skeleton className="hidden lg:block h-4 w-full max-w-xl opacity-25" />
        </div>
      </div>
      <div className="container-page py-10 grid lg:grid-cols-[260px_1fr] gap-8">
        <div className="hidden lg:block space-y-4">
          <Skeleton className="h-[460px] rounded-2xl" />
        </div>
        <div className="space-y-5">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-8 w-20 rounded-full" />
            ))}
          </div>
          <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card p-3 sm:p-4 space-y-3">
                <Skeleton className="w-full aspect-[4/3] rounded-xl" />
                <Skeleton className="h-3.5 w-20 rounded-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex justify-between pt-2 border-t border-line">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-14" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Product Detail (/id/products/[slug]) — content area only.
 */
export function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-ivory">
      <div className="container-page py-8 space-y-6">
        <Skeleton className="h-4 w-56" />
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="w-full aspect-[4/3] rounded-2xl" />
            <div className="grid grid-cols-4 gap-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="aspect-[4/3] rounded-xl" />
              ))}
            </div>
            <Skeleton className="h-36 rounded-2xl" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="card p-6 space-y-4">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <Skeleton className="h-8 w-4/5" />
              <Skeleton className="h-8 w-44" />
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-12 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Activities List (/id/activities) — content area only.
 */
export function ActivitiesSkeleton() {
  return (
    <div className="min-h-screen bg-ivory">
      <div className="bg-forest-900/90 py-14">
        <div className="container-page space-y-3">
          <Skeleton className="h-4 w-52 opacity-30" />
          <Skeleton className="h-10 w-full max-w-xl opacity-35" />
          <Skeleton className="h-4 w-full max-w-lg opacity-25" />
        </div>
      </div>
      <div className="container-page py-12 space-y-5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card overflow-hidden grid md:grid-cols-12">
            <Skeleton className="md:col-span-4 aspect-[16/10] md:h-56 rounded-none" />
            <div className="md:col-span-8 p-6 space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="pt-4 flex justify-between">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Kolaborator (/id/partners) — content area only.
 */
export function PartnersSkeleton() {
  return (
    <div className="min-h-screen bg-ivory">
      <div className="bg-forest-900/90 py-14 sm:py-16">
        <div className="container-page space-y-3">
          <Skeleton className="h-4 w-56 opacity-30" />
          <Skeleton className="h-10 w-full max-w-2xl opacity-35" />
          <Skeleton className="h-4 w-full max-w-xl opacity-25" />
        </div>
      </div>
      <div className="container-page py-12 space-y-10">
        {[1, 2].map((i) => (
          <div key={i} className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3">
                <Skeleton className="h-6 w-52 rounded-full" />
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-11 w-48 rounded-full mt-2" />
              </div>
              <div className="lg:col-span-6">
                <Skeleton className="w-full aspect-[16/10] rounded-2xl" />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((k) => (
                <Skeleton key={k} className="h-28 rounded-2xl" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Activity Article Detail (/id/activities/[slug]) — content area only.
 */
export function ActivityDetailSkeleton() {
  return (
    <div className="min-h-screen bg-ivory">
      <div className="container-page max-w-4xl py-10 space-y-6">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-10 w-full max-w-2xl" />
        <Skeleton className="w-full aspect-[16/9] rounded-2xl" />
        <div className="space-y-3 pt-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Auth pages (/auth/login, /auth/register, /auth/complete).
 * Shows a centered card skeleton matching LoginForm / RegisterForm (never PublicHomeSkeleton).
 */
export function AuthSkeleton() {
  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6 sm:p-8 space-y-5">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-3.5 w-64" />
        </div>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-11 w-full rounded-xl" />
          </div>
          <Skeleton className="h-11 w-full rounded-xl mt-2" />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton handoff for Seller & Admin Portal pages (/seller/* & /admin/*) —
 * main workspace content ONLY (header, desktop left sidebar, and mobile bottom nav stay static).
 */
export function PortalSkeleton() {
  return (
    <div className="h-full w-full bg-ivory overflow-hidden p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-8 w-56" />
          </div>
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 sm:h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
