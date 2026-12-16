import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthFrame } from '@/components/auth/auth-frame';
import { GoogleButton } from '@/components/auth/google-button';
import { LoginForm } from '@/components/auth/login-form';
import { safeNext } from '@/lib/config';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Log in' };

type Props = { searchParams: Promise<{ next?: string | string[]; error?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next: wanted, error } = await searchParams;
  const next = safeNext(wanted);
  if (await getSession()) redirect(next ?? '/dashboard');
  return (
    <AuthFrame image="/photos/cart.jpg" alt="A farmer driving a bullock cart along a misty village road" line="First light, and the harvest is already yours">
      <div className="kh-col kh-g8 mt-4">
        <h1 className="kh-h1">Log in</h1>
        <p className="kh-mut">New here? <Link className="kh-link" href={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}>Create an account</Link></p>
      </div>
      {error && <p className="kh-note kh-r" role="alert">Google login did not finish. Please try again, or use your email.</p>}
      <GoogleButton next={next ?? '/dashboard'} />
      <LoginForm next={next ?? '/dashboard'} />
    </AuthFrame>
  );
}
