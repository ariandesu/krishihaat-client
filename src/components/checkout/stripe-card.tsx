'use client';

import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js/pure';
import { ArrowRight, Lock } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Contour } from '@/components/shared/contour';
import { LogoMark } from '@/components/shared/logo';
import { api } from '@/lib/api';
import { STRIPE_KEY } from '@/lib/config';
import { errorMessage } from '@/lib/errors';
import { taka } from '@/lib/format';
import type { Order } from '@/lib/types';

let stripePromise: ReturnType<typeof loadStripe> | null = null;
const getStripe = () => (stripePromise ??= loadStripe(STRIPE_KEY));

export function StripeCard({ order }: { order: Order }) {
  return <Elements stripe={getStripe()} options={{ fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Anek+Latin:wght@400;500' }] }}><CardForm order={order} /></Elements>;
}

/** The card fields are Stripe's own secure frames. This site never receives the numbers. */
function CardForm({ order }: { order: Order }) {
  const router = useRouter();
  const stripe = useStripe();
  const elements = useElements();
  const dark = useTheme().resolvedTheme === 'dark';
  const [name, setName] = useState(order.buyerName);
  const [brand, setBrand] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const style = {
    base: { fontFamily: '"Anek Latin", sans-serif', fontSize: '17px', color: dark ? '#eaf3ed' : '#12241b', iconColor: dark ? '#8fd6a9' : '#1f7a48', '::placeholder': { color: dark ? '#8ba396' : '#66786e' } },
    invalid: { color: dark ? '#ff9aac' : '#b3213f' },
  };

  const fail = (message: string) => {
    setProblem(message);
    toast.error(message);
    setBusy(false);
  };

  const pay = async (event: React.FormEvent) => {
    event.preventDefault();
    const card = elements?.getElement(CardNumberElement);
    if (!stripe || !card) return;
    setBusy(true);
    setProblem('');
    try {
      const { clientSecret } = await api<{ clientSecret: string }>(`/orders/${order._id}/pay`, { method: 'POST', body: { provider: 'stripe' } });
      // Stripe opens the bank's own verification window here when the card needs it.
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, { payment_method: { card, billing_details: { name, email: order.buyerEmail } } });
      if (paymentIntent) router.push(`/payment/confirming?order=${order._id}&payment_intent=${paymentIntent.id}`);
      else fail(error?.message ?? 'The card could not be charged. Please try again.');
    } catch (error) {
      fail(errorMessage(error));
    }
  };

  return (
    <form className="kh-col kh-g24" onSubmit={pay}>
      <div className="kh-row kh-split items-center! gap-7! border-t pt-6.5">
        <div className="w-77.5 flex-none" aria-hidden="true">
          <div className="kh-ccard kh-dusk">
            <Contour centre={80} />
            <div className="kh-row kh-between"><span className="kh-logo text-[22px]!"><LogoMark /><span>KrishiHaat</span></span><span className="kh-h3 capitalize">{brand}</span></div>
            <span className="kh-chipx" />
            <span className="kh-cn">•••• •••• •••• ••••</span>
            <span><span className="kh-xs text-[#a9c6b5]">Name on card</span><br /><span className="kh-b">{name || 'Your name'}</span></span>
          </div>
        </div>
        <div className="kh-grow kh-col kh-g16">
          <label className="kh-f"><span className="kh-lab">Card number</span><CardNumberElement className="kh-in pt-3.5!" options={{ style, showIcon: true }} onChange={(event) => setBrand(event.brand === 'unknown' ? '' : event.brand)} /></label>
          <div className="grid grid-cols-2 gap-3.5">
            <label className="kh-f"><span className="kh-lab">Expiry</span><CardExpiryElement className="kh-in pt-3.5!" options={{ style }} /></label>
            <label className="kh-f"><span className="kh-lab">Security code</span><CardCvcElement className="kh-in pt-3.5!" options={{ style }} /></label>
          </div>
          <label className="kh-f"><span className="kh-lab">Name on card</span><input className="kh-in" autoComplete="cc-name" value={name} onChange={(event) => setName(event.target.value)} required /></label>
        </div>
      </div>
      {problem && <p className="kh-note kh-r" role="alert">{problem}</p>}
      <button className="kh-btn kh-ac kh-xl kh-full kh-go" disabled={busy || !stripe}>{busy ? 'Paying…' : `Pay ${taka(order.totalAmount)}`}<ArrowRight className="kh-i" aria-hidden="true" /></button>
      <p className="kh-hint kh-row kh-g8 justify-center"><Lock className="kh-i" aria-hidden="true" />Card details go straight to Stripe. KrishiHaat never sees them.</p>
    </form>
  );
}
