import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AuthFrame } from '@/components/auth/auth-frame';
import { GoogleButton } from '@/components/auth/google-button';
import { RegisterForm } from '@/components/auth/register-form';
import { safeNext } from '@/lib/config';
import { getSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Create your account' };

type Props = { searchParams: Promise<{ next?: string | string[]; type?: string | string[] }> };

export default async function RegisterPage({ searchParams }: Props) {
  const { next: wanted, type } = await searchParams;
  const next = safeNext(wanted);
  if (await getSession()) redirect(next ?? '/dashboard');
  return (
    <AuthFrame wide image="/photos/sheaves.jpg" alt="Farmers carrying paddy from the field" line="Buy from a farm, or sell from yours">
      <div className="kh-col kh-g8 mt-3">
        <h1 className="kh-h1">Create your account</h1>
        <p className="kh-mut">Already registered? <Link className="kh-link" href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}>Log in</Link></p>
      </div>
      <GoogleButton next={next ?? '/dashboard'} />
      <RegisterForm next={next ?? '/dashboard'} startAsOperator={type === 'operator'} />
    </AuthFrame>
  );
}
