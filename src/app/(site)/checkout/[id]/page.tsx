import type { Metadata } from 'next';
import { Checkout } from '@/components/checkout/checkout';
import { requireRole } from '@/lib/session';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole('user');
  return <Checkout orderId={(await params).id} />;
}
