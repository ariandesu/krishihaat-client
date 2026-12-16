import { LockKeyhole } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { DASHBOARD } from '@/lib/config';
import { requireSession } from '@/lib/session';

export const metadata: Metadata = { title: 'No access', robots: { index: false } };

const PLURAL = { user: 'buyers', operator: 'operators', admin: 'admins' } as const;
const SINGULAR = { user: 'a buyer', operator: 'an operator', admin: 'an admin' } as const;

export default async function ForbiddenPage({ searchParams }: { searchParams: Promise<{ for?: string | string[] }> }) {
  const [{ for: wanted }, user] = await Promise.all([searchParams, requireSession()]);
  const audience = typeof wanted === 'string' && Object.hasOwn(PLURAL, wanted) ? PLURAL[wanted as keyof typeof PLURAL] : 'other accounts';
  return (
    <main className="kh-dusk kh-np grid min-h-dvh place-items-center px-6 pt-32 pb-16">
      <div className="kh-col kh-g24 max-w-190 items-center text-center">
        <span className="kh-big kh-sun"><LockKeyhole className="kh-i" aria-hidden="true" /></span>
        <Contour />
        <h1 className="kh-d1"><SlideUpText>{`This page is for ${audience}`}</SlideUpText></h1>
        <p className="kh-lead text-[#c5dacd]">You are logged in as {user.name}, {SINGULAR[user.role]}. Everything for your account is on your own dashboard.</p>
        <Link className="kh-btn kh-ac kh-xl" href={DASHBOARD[user.role]}>Go to my dashboard</Link>
      </div>
    </main>
  );
}
