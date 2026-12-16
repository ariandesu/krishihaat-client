'use client';

import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { LoadError } from '@/components/shared/states';
import { api } from '@/lib/api';
import { API_URL, STRIPE_KEY } from '@/lib/config';
import type { PaymentProvider } from '@/lib/constants';
import { errorMessage } from '@/lib/errors';
import { kg } from '@/lib/format';
import type { Order } from '@/lib/types';
import { useApi } from '@/lib/use-api';
import { CheckoutSteps } from './checkout-steps';
import { OrderSummary } from './order-summary';

const StripeCard = dynamic(() => import('./stripe-card').then((module) => module.StripeCard), { loading: () => <span className="kh-sk h-64" /> });

const METHODS = [
  { id: 'sslcommerz', name: 'SSLCommerz', text: 'Mobile banking and Bangladeshi cards', marks: ['bKash', 'Nagad', 'Rocket', 'Cards'] },
  { id: 'stripe', name: 'Stripe', text: 'International credit and debit cards', marks: ['Visa', 'Mastercard', 'Amex'] },
] as const;

/** Stripe is offered only when both this site and the API have it set up. */
function useStripeAvailable() {
  const { data } = useSWR(STRIPE_KEY ? 'payment-features' : null, async () => (await (await fetch(`${API_URL}/api/health`)).json()) as { features?: { stripe?: boolean } });
  return Boolean(data?.features?.stripe);
}

export function Checkout({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { data: order, error, mutate } = useApi<Order>(`/orders/my/${orderId}`);
  const [provider, setProvider] = useState<PaymentProvider>('sslcommerz');
  const stripeAvailable = useStripeAvailable();
  const settled = order && order.paymentStatus !== 'unpaid';

  useEffect(() => {
    if (settled) router.replace(`/payment/success?order=${orderId}`);
  }, [settled, orderId, router]);

  const methods = METHODS.filter(({ id }) => id !== 'stripe' || stripeAvailable);
  const payable = order && !settled && (order.status === 'pending' || order.status === 'failed');

  return (
    <main className="kh-tint">
      <section className="kh-dusk pt-34 pb-37">
        <Contour />
        <div className="kh-wrap kh-col kh-g24 kh-ctr max-w-295!">
          <CheckoutSteps current={2} />
          <h1 className="kh-d1 text-[clamp(42px,5.4vw,72px)]!"><SlideUpText>How would you like to pay?</SlideUpText></h1>
          <p className="kh-lead kh-blur max-w-[34em] text-[#c5dacd]">{order ? `Your ${kg(order.quantityKg)} is not held until the payment is confirmed.` : 'Your kilos are not held until the payment is confirmed.'}</p>
        </div>
      </section>
      <div className="kh-wrap kh-row kh-split relative z-2 -mt-23 max-w-295! items-start! gap-6! pb-28">
        <section className="kh-panel kh-grow kh-col kh-g24 rounded-[30px]! p-[clamp(18px,3vw,32px)]" aria-busy={!order && !error}>
          <h2 className="kh-h3 text-[28px]!">Payment method</h2>
          {error ? <LoadError error={error} onRetry={() => void mutate()} /> : !order || settled ? (
            <><span className="kh-sk h-20" /><span className="kh-sk h-20" /><span className="kh-sk h-15" /></>
          ) : !payable ? (
            <><p className="kh-note">This order was cancelled, so it cannot be paid.</p><Link className="kh-btn kh-full" href="/batches">Find another harvest</Link></>
          ) : (
            <>
              <fieldset className="kh-col kh-g16">
                <legend className="sr-only">Payment method</legend>
                {methods.map(({ id, name, text, marks }) => (
                  <label key={id} className={`kh-pm cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-ring ${provider === id ? 'kh-on' : ''}`}>
                    <input type="radio" name="provider" className="sr-only" checked={provider === id} onChange={() => setProvider(id)} />
                    <span className="kh-rb" aria-hidden="true" />
                    <span className="kh-grow"><span className="kh-h3">{name}</span><br /><span className="kh-mut">{text}</span></span>
                    <span className="kh-row kh-g4 kh-wrapx kh-mk">{marks.map((mark) => <span key={mark} className="kh-bdg kh-plain">{mark}</span>)}</span>
                  </label>
                ))}
              </fieldset>
              {provider === 'stripe' && stripeAvailable ? <StripeCard order={order} /> : <SslcommerzPay order={order} />}
            </>
          )}
        </section>
        {order ? <OrderSummary order={order} /> : !error && <span className="kh-sk h-130 w-87.5 rounded-[30px]!" />}
      </div>
    </main>
  );
}

function SslcommerzPay({ order }: { order: Order }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const pay = async () => {
    setBusy(true);
    setProblem('');
    try {
      const { url } = await api<{ url: string }>(`/orders/${order._id}/pay`, { method: 'POST', body: { provider: 'sslcommerz' } });
      window.location.assign(url);
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <>
      <div className="kh-note kh-g">
        <ShieldCheck className="kh-i" aria-hidden="true" />
        <div><p className="kh-b">You will finish in SSLCommerz’s secure window</p><p>Choose bKash, Nagad, Rocket or a card there. You return to KrishiHaat as soon as you have paid.</p></div>
      </div>
      {problem && <p className="kh-note kh-r" role="alert">{problem}</p>}
      <button type="button" className="kh-btn kh-ac kh-xl kh-full kh-go" disabled={busy} onClick={pay}>{busy ? 'Opening SSLCommerz…' : 'Continue to SSLCommerz'}<ArrowRight className="kh-i" aria-hidden="true" /></button>
      <p className="kh-hint kh-row kh-g8 justify-center"><Lock className="kh-i" aria-hidden="true" />KrishiHaat never sees or stores your card number</p>
    </>
  );
}
