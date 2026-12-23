'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { DateTab } from '@/components/shared/date-tab';
import { FarmImage } from '@/components/shared/farm-image';
import { LoadError } from '@/components/shared/states';
import { date, kg, taka } from '@/lib/format';
import type { Order } from '@/lib/types';
import { useApi } from '@/lib/use-api';

type Kind = 'success' | 'fail' | 'cancel';
type Shown = Kind | 'refund';

const BADGE: Record<Shown, [tone: string, label: string]> = {
  success: ['kh-ok', 'Paid and confirmed'],
  refund: ['kh-ref', 'Refund Pending'],
  fail: ['kh-bad', 'Payment failed'],
  cancel: ['', 'Payment cancelled'],
};

/** The address only says where the buyer came from. What is shown always follows the order itself. */
function outcome(kind: Kind, order: Order | undefined): Shown | 'unsettled' {
  if (order?.paymentStatus === 'paid') return 'success';
  if (order?.paymentStatus === 'refund_pending') return 'refund';
  return kind === 'success' ? 'unsettled' : kind;
}

/** One toast per order. The id stops a second one when the page renders again. */
function announce(shown: Shown, orderId: string | null) {
  const options = { id: `payment-${orderId}` };
  if (shown === 'success') toast.success('Payment confirmed', options);
  else if (shown === 'refund') toast.warning('Sold out. Your refund is pending.', options);
  else if (shown === 'fail') toast.error('Payment failed. Nothing was charged.', options);
  else toast.info('Payment cancelled. Nothing was charged.', options);
}

function copy(shown: Shown, order: Order | undefined): [title: string, text: string] {
  if (shown === 'success' && order) {
    return order.status === 'confirmed'
      ? [`Your ${kg(order.quantityKg)} is booked`, `${order.farmName} will pick it on ${date(order.harvestDate)}, then send it to ${order.deliveryAddress}, ${order.deliveryDistrict}.`]
      : [`Your ${kg(order.quantityKg)} is paid for`, `This order is ${order.status}. You can follow it in My orders.`];
  }
  if (shown === 'refund' && order) return ['Your order could not be filled', `The last kilos were booked, or the farm closed the batch, before this order could be completed. It is cancelled, and your ${taka(order.totalAmount)} is marked for a refund.`];
  if (shown === 'cancel') return ['You cancelled the payment', 'Nothing was charged and no kilos were booked. You can still pay while the batch is open.'];
  return ['The payment did not go through', 'Nothing was charged and no kilos were booked. Check your balance or card details, then try again.'];
}

export function PaymentResult({ kind, orderId }: { kind: Kind; orderId: string | null }) {
  const router = useRouter();
  const { data: order, error, isLoading, mutate } = useApi<Order>(orderId && `/orders/my/${orderId}`);
  const shown = outcome(kind, order);
  const unsettled = shown === 'unsettled' && order;

  useEffect(() => {
    if (unsettled) router.replace(`/payment/confirming?order=${orderId}`);
  }, [unsettled, orderId, router]);

  const announced = isLoading || error || shown === 'unsettled' ? null : shown;
  useEffect(() => {
    if (announced) announce(announced, orderId);
  }, [announced, orderId]);

  return (
    <main className="kh-dusk">
      <Contour />
      <div className="kh-wrap kh-row kh-split max-w-280! items-stretch! gap-4! pt-38 pb-32">
        {isLoading || unsettled ? <span className="kh-sk h-110 flex-1 rounded-[30px]!" aria-label="Loading" /> : (
          <div className="kh-panel kh-grow kh-col kh-g24 z-1 justify-center rounded-[30px]! p-[clamp(24px,4vw,44px)] text-foreground">
            {error ? <LoadError error={error} onRetry={() => void mutate()} /> : shown === 'unsettled' ? (
              <><h1 className="kh-h1">We could not find that order</h1><p className="kh-lead kh-mut">Your orders and their payment status are on your dashboard.</p><div><Link className="kh-btn" href="/dashboard/user/orders">Go to my orders</Link></div></>
            ) : <Result shown={shown} order={order} />}
          </div>
        )}
        {order && (
          <div className="relative min-h-75 w-100 flex-none overflow-hidden rounded-[30px]">
            <FarmImage src={order.image} alt={order.cropName} />
            <span className="absolute bottom-5 left-5"><DateTab value={order.harvestDate} large /></span>
          </div>
        )}
      </div>
    </main>
  );
}

function Result({ shown, order }: { shown: Shown; order: Order | undefined }) {
  const [tone, label] = BADGE[shown];
  const [title, text] = copy(shown, order);
  const paid = shown === 'success' || shown === 'refund';
  return (
    <>
      <div><span className={`kh-bdg ${tone}`}>{label}</span></div>
      <h1 className="kh-h1"><SlideUpText>{title}</SlideUpText></h1>
      <p className="kh-lead kh-mut">{text}</p>
      {paid && order && (
        <dl className="kh-kv border-y py-5">
          <dt>Batch</dt><dd>{order.batchTitle}</dd>
          <dt>Quantity</dt><dd>{kg(order.quantityKg)}</dd>
          <dt>Amount</dt><dd>{taka(order.totalAmount)}</dd>
          <dt>Transaction ID</dt><dd className="break-all">{order.tranId}</dd>
        </dl>
      )}
      <div className="kh-row kh-wrapx">
        {shown === 'success' && <><Link className="kh-btn" href="/dashboard/user/orders">Go to my orders</Link><Link className="kh-btn kh-out" href="/batches">Browse more harvests</Link></>}
        {shown === 'refund' && <><Link className="kh-btn" href="/dashboard/user/payments">View payment record</Link><Link className="kh-btn kh-out" href="/batches">Find another harvest</Link></>}
        {!paid && (order ? (
          <><Link className="kh-btn" href={`/checkout/${order._id}`}>Try paying again</Link><Link className="kh-btn kh-out" href={`/batches/${order.batchId}`}>Back to the batch</Link></>
        ) : (
          <><Link className="kh-btn" href="/dashboard/user/orders">Go to my orders</Link><Link className="kh-btn kh-out" href="/batches">Browse harvests</Link></>
        ))}
      </div>
    </>
  );
}
