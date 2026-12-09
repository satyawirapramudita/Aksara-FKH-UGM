import type { ReactNode } from 'react';
import AutoPageView from '@/components/auto-page-view';

export default function LocaleLayout({ children }: { children: ReactNode }) {
  return <>
    <AutoPageView />
    {children}
  </>;
}
