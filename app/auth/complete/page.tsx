import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getOnboardingSession } from '@/lib/auth';
import CompleteRegistrationForm from '@/components/complete-registration-form';
export default async function CompleteRegistration(){
  const user=await getOnboardingSession();
  if(!user) redirect('/auth/login');
  return <main className="min-h-screen bg-ivory py-8"><div className="container"><Link href="/id" className="inline-flex items-center gap-2 text-sm font-bold text-forest-700 mb-5">← Kembali ke website</Link><CompleteRegistrationForm/></div></main>;
}
