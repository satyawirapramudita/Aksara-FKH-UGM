'use client';

import React, { createContext, useContext } from 'react';
import type { PublicPageVisibility } from '@/lib/queries';

const DEFAULT_VISIBILITY: PublicPageVisibility = {
  home: true,
  partners: true,
  activities: true,
  products: true,
};

const PublicVisibilityContext = createContext<PublicPageVisibility>(DEFAULT_VISIBILITY);

export function PublicVisibilityProvider({
  value,
  children,
}: {
  value: PublicPageVisibility;
  children: React.ReactNode;
}) {
  return (
    <PublicVisibilityContext.Provider value={value}>
      {children}
    </PublicVisibilityContext.Provider>
  );
}

export function usePublicVisibility(): PublicPageVisibility {
  return useContext(PublicVisibilityContext);
}
