import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import AutoPageView from '@/components/auto-page-view';

/**
 * Locale layout — this project is strictly Bahasa Indonesia only (/id).
 * Any non-Indonesian locale route (such as /en) is redirected to /id.
 */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (locale !== 'id') {
    redirect('/id');
  }
  return (
    <>
      <AutoPageView />
      {children}
    </>
  );
}
