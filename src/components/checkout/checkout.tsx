'use client';

import { ArrowRight, Lock, ShieldCheck } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import useSWR from 'swr';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { LoadError } from '@/components/shared/states';
import { api } from '@/lib/api';
import { API_URL, STRIPE_KEY } from '@/lib/config';
import type { PaymentProvider } from '@/lib/constants';
import { ApiError, errorMessage } from '@/lib/errors';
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

type Features = { features?: { sslcommerz?: boolean; stripe?: boolean } };

/** Which providers the API has set up. Stripe also needs its key on this site. If the API does not say, only SSLCommerz is offered. */
function useProviders() {
  const { data, isLoading } = useSWR('payment-features', async () => (await (await fetch(`${API_URL}/api/health`)).json()) as Features);
  return { isLoading, sslcommerz: data?.features?.sslcommerz ?? true, stripe: Boolean(STRIPE_KEY && data?.features?.stripe) };
}

export function Checkout({ orderId }: { orderId: string }) {
  const router = useRouter();
  const { data: order, error, mutate } = useApi<Order>(`/orders/my/${orderId}`);
  const [chosen, setChosen] = useState<PaymentProvider>('sslcommerz');
  const [gatewayDown, setGatewayDown] = useState(false);
  const providers = useProviders();
  // SSLCommerz comes first. Stripe takes over when SSLCommerz is not set up or does not answer.
  const fallback = providers.stripe && (!providers.sslcommerz || gatewayDown);
  const provider: PaymentProvider = fallback || (chosen === 'stripe' && providers.stripe) ? 'stripe' : 'sslcommerz';
  const settled = order && order.paymentStatus !== 'unpaid';

  useEffect(() => {
    if (settled) router.replace(`/payment/success?order=${orderId}`);
  }, [settled, orderId, router]);

  const methods = METHODS.filter(({ id }) => id !== 'stripe' || providers.stripe);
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
          {error ? <LoadError error={error} onRetry={() => void mutate()} /> : !order || settled || providers.isLoading ? (
            <><span className="kh-sk h-20" /><span className="kh-sk h-20" /><span className="kh-sk h-15" /></>
          ) : !payable ? (
            <><p className="kh-note">This order was cancelled, so it cannot be paid.</p><Link className="kh-btn kh-full" href="/batches">Find another harvest</Link></>
          ) : (
            <>
              <fieldset className="kh-col kh-g16">
                <legend className="sr-only">Payment method</legend>
                {methods.map(({ id, name, text, marks }) => {
                  const off = id === 'sslcommerz' && fallback;
                  return (
                    <label key={id} className={`kh-pm has-focus-visible:outline-3 has-focus-visible:outline-ring ${off ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${provider === id ? 'kh-on' : ''}`}>
                      <input type="radio" name="provider" className="sr-only" checked={provider === id} disabled={off} onChange={() => setChosen(id)} />
                      <span className="kh-rb" aria-hidden="true" />
                      <span className="kh-grow"><span className="kh-h3">{name}</span><br /><span className="kh-mut">{off ? 'Not available right now. Please pay by card with Stripe.' : text}</span></span>
                      <span className="kh-row kh-g4 kh-wrapx kh-mk">{marks.map((mark) => <span key={mark} className="kh-bdg kh-plain">{mark}</span>)}</span>
                    </label>
                  );
                })}
              </fieldset>
              {provider === 'stripe' ? <StripeCard order={order} /> : <SslcommerzPay order={order} onUnavailable={providers.stripe ? () => setGatewayDown(true) : undefined} />}
            </>
          )}
        </section>
        {order ? <OrderSummary order={order} /> : !error && <span className="kh-sk h-130 w-87.5 rounded-[30px]!" />}
      </div>
    </main>
  );
}

/** "onUnavailable" is given when there is another way to pay. */
function SslcommerzPay({ order, onUnavailable }: { order: Order; onUnavailable?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const pay = async () => {
    setBusy(true);
    setProblem('');
    try {
      const { url } = await api<{ url: string }>(`/orders/${order._id}/pay`, { method: 'POST', body: { provider: 'sslcommerz' } });
      window.location.assign(url);
    } catch (error) {
      if (onUnavailable && error instanceof ApiError && error.status === 503) {
        toast.warning('SSLCommerz is not available right now. You can pay with Stripe instead.');
        onUnavailable();
        return;
      }
      setProblem(errorMessage(error));
      toast.error(errorMessage(error));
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
