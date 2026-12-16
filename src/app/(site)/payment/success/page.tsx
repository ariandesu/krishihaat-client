import type { Metadata } from 'next';
import { PaymentResult } from '@/components/checkout/payment-result';
import { idFrom } from '@/lib/config';
import { requireRole } from '@/lib/session';

export const metadata: Metadata = { title: 'Payment', robots: { index: false } };

export default async function PaymentSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  await requireRole('user');
  return <PaymentResult kind="success" orderId={idFrom((await searchParams).order)} />;
}
