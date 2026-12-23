'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSWRConfig } from 'swr';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { Logo } from '@/components/shared/logo';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/errors';
import { kg, taka } from '@/lib/format';
import type { Order } from '@/lib/types';
import { CheckoutSteps } from './checkout-steps';

const EVERY_MS = 3000;
const ATTEMPTS = 30;

/** Asks the API to check with the payment provider until the order is settled. */
export function Confirming({ orderId, paymentIntentId }: { orderId: string | null; paymentIntentId: string | null }) {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [order, setOrder] = useState<Order | null>(null);
  const [gaveUp, setGaveUp] = useState(!orderId);

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const check = async (attempt: number) => {
      try {
        const latest = await api<Order>(`/orders/${orderId}/check`, { method: 'POST', body: paymentIntentId ? { paymentIntentId } : {} });
        if (!active) return;
        // The checkout page left the unpaid order in the cache, and the result page would show that first.
        if (latest.paymentStatus !== 'unpaid' || latest.status === 'failed') await mutate(`/orders/my/${orderId}`, latest, { revalidate: false });
        if (latest.paymentStatus !== 'unpaid') return router.replace(`/payment/success?order=${orderId}`);
        if (latest.status === 'failed') return router.replace(`/payment/fail?order=${orderId}`);
        setOrder(latest);
      } catch (error) {
        if (!active) return;
        // A wrong address, not this buyer's order, or logged out. Trying again would not help.
        if (error instanceof ApiError && [400, 401, 403, 404].includes(error.status)) return setGaveUp(true);
      }
      if (attempt < ATTEMPTS) timer = setTimeout(() => void check(attempt + 1), EVERY_MS);
      else setGaveUp(true);
    };
    void check(1);
    return () => { active = false; clearTimeout(timer); };
  }, [orderId, paymentIntentId, router, mutate]);

  return (
    <main className="kh-dusk kh-np kh-vmodal min-h-dvh!">
      <Contour />
      <div className="kh-col kh-g32 relative w-full max-w-155 items-center">
        <div className="kh-white"><Logo /></div>
        <CheckoutSteps current={3} />
        <div className="kh-col kh-g16 kh-ctr" role="status">
          <h1 className="kh-d1 text-[clamp(42px,9vw,68px)]!"><SlideUpText>{gaveUp ? 'Still waiting for confirmation' : 'Confirming your payment'}</SlideUpText></h1>
          <p className="kh-lead max-w-[26em] text-[#c5dacd]">
            {gaveUp ? 'The payment provider has not answered yet. If you paid, your order updates by itself. Please do not pay twice.' : 'This usually takes a few seconds. Please keep this page open.'}
          </p>
        </div>
        {gaveUp ? <Link className="kh-btn kh-ac kh-xl" href="/dashboard/user/orders">Go to my orders</Link> : (
          <>
            <ol className="kh-gcard kh-col kh-g24 w-full p-7.5">
              <li className="kh-row kh-ok gap-4!">
                <span className="kh-nd2"><Check className="kh-i" aria-hidden="true" /></span>
                <span><span className="kh-b text-[19px]">You are back from the payment page</span><br /><span className="kh-sm text-[#a9c6b5]">{order ? `${order.tranId}, ${taka(order.totalAmount)}` : 'Finding your order'}</span></span>
              </li>
              <li className="kh-row kh-now gap-4!">
                <span className="kh-nd2"><i className="kh-spin" /></span>
                <span><span className="kh-b text-[19px]"><span className="kh-shim">Checking it with the payment provider</span></span><br /><span className="kh-sm text-[#a9c6b5]">Matching the amount and transaction ID</span></span>
              </li>
              <li className="kh-row gap-4!">
                <span className="kh-nd2" />
                <span><span className="kh-b text-[19px]">{order ? `Booking your ${kg(order.quantityKg)}` : 'Booking your kilos'}</span><br /><span className="kh-sm text-[#a9c6b5]">{order?.batchTitle ?? 'As soon as the payment is confirmed'}</span></span>
              </li>
            </ol>
            <p className="text-center text-[#c5dacd]">Taking longer than a minute? You can follow it in <Link href="/dashboard/user/orders" className="text-white underline underline-offset-4">My orders</Link>.</p>
          </>
        )}
      </div>
    </main>
  );
}
