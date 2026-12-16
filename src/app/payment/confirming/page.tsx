import type { Metadata } from 'next';
import { Confirming } from '@/components/checkout/confirming';
import { idFrom } from '@/lib/config';
import { requireRole } from '@/lib/session';

export const metadata: Metadata = { title: 'Confirming your payment', robots: { index: false } };

type Props = { searchParams: Promise<{ order?: string | string[]; payment_intent?: string | string[] }> };

export default async function ConfirmingPage({ searchParams }: Props) {
  await requireRole('user');
  const { order, payment_intent: intent } = await searchParams;
  return <Confirming orderId={idFrom(order)} paymentIntentId={typeof intent === 'string' ? intent : null} />;
}
