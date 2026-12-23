'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Lock, Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { RollingTaka } from '@/components/motion/rolling-taka';
import { Field } from '@/components/shared/field';
import { api } from '@/lib/api';
import { useAccount } from '@/lib/auth-client';
import { DASHBOARD } from '@/lib/config';
import { DISTRICTS } from '@/lib/constants';
import { ApiError, errorMessage } from '@/lib/errors';
import { kg, taka } from '@/lib/format';
import { orderSchema } from '@/lib/schemas';
import type { Batch, Order, SessionUser } from '@/lib/types';

const PANEL = 'kh-panel kh-col kh-g24 rounded-[28px]! p-7.5 shadow-[0_0_0_1px_var(--line),0_40px_80px_-36px_rgb(11_42_28/.45)]!';

function Heading({ batch }: { batch: Batch }) {
  return (
    <div className="kh-row kh-between items-baseline!">
      <h2 className="kh-h3 text-[30px]!">Pre-order</h2>
      <span><span className="kh-num text-[32px]!">{taka(batch.pricePerKg)}</span><span className="kh-mut"> /kg</span></span>
    </div>
  );
}

/** Why nobody can order this batch, or null when it is open. */
function closedReason(batch: Batch, now: number): string | null {
  if (batch.status === 'cancelled') return 'This batch was cancelled by the farm.';
  if (batch.status !== 'open' || new Date(batch.harvestDate).getTime() <= now) return 'This harvest has been picked, so orders are closed.';
  if (batch.availableKg === 0) return 'Every kilo of this batch is booked.';
  if (batch.availableKg < batch.minOrderKg) return `Only ${kg(batch.availableKg)} is left, which is below the smallest order of ${kg(batch.minOrderKg)}.`;
  return null;
}

export function OrderPanel({ batch }: { batch: Batch }) {
  const { user, isPending } = useAccount();
  const [now] = useState(() => Date.now());
  const closed = closedReason(batch, now);

  if (closed) {
    const closedLabel =
      batch.status !== 'open' || new Date(batch.harvestDate).getTime() <= now ? 'Orders closed' : batch.availableKg <= 0 ? 'Sold out' : 'Orders closed';
    return (
      <section className={PANEL} id="order">
        <Heading batch={batch} />
        <p className="kh-note">{closed}</p>
        <button type="button" className="kh-btn kh-full" disabled>{closedLabel}</button>
        <Link className="kh-btn kh-full" href="/batches">Find another harvest</Link>
      </section>
    );
  }
  if (isPending) return <section className={PANEL} id="order" aria-busy="true"><Heading batch={batch} />{[0, 1, 2, 3].map((key) => <span key={key} className="kh-sk h-12" />)}</section>;
  if (!user) {
    const next = encodeURIComponent(`/batches/${batch._id}`);
    return (
      <section className={PANEL} id="order">
        <Heading batch={batch} />
        <p className="kh-mut">Log in with a buyer account to choose your kilos and pay. The smallest order is {kg(batch.minOrderKg)}.</p>
        <Link className="kh-btn kh-ac kh-xl kh-full kh-go" href={`/login?next=${next}`}>Pre-order now<ArrowRight className="kh-i" aria-hidden="true" /></Link>
        <p className="kh-mut">New here? <Link className="kh-link" href={`/register?next=${next}`}>Create an account</Link></p>
      </section>
    );
  }
  if (user.role !== 'user') {
    return (
      <section className={PANEL} id="order">
        <Heading batch={batch} />
        <p className="kh-note">Only buyers can place orders. You are logged in as {user.role === 'admin' ? 'an admin' : 'an operator'}.</p>
        <Link className="kh-btn kh-full" href={DASHBOARD[user.role]}>Go to my dashboard</Link>
      </section>
    );
  }
  return <BuyerForm batch={batch} user={user} />;
}

function BuyerForm({ batch, user }: { batch: Batch; user: SessionUser }) {
  const router = useRouter();
  const { minOrderKg, availableKg, pricePerKg, deliveryCharge } = batch;
  const { register, handleSubmit, setError, setValue, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(orderSchema(batch)),
    defaultValues: { quantityKg: minOrderKg, buyerPhone: user.phone ?? '', deliveryDistrict: user.district ?? ('' as never), deliveryAddress: user.address ?? '' },
  });
  const typed = useWatch({ control, name: 'quantityKg' });
  const quantity = Number.isInteger(typed) && typed > 0 ? typed : 0;
  const change = (by: number) => setValue('quantityKg', Math.min(availableKg, Math.max(minOrderKg, quantity + by)), { shouldValidate: true });

  const submit = handleSubmit(async (values) => {
    try {
      const { order } = await api<{ order: Order }>('/orders', { method: 'POST', body: { batchId: batch._id, ...values } });
      toast.success('Order placed. Now choose how to pay.');
      router.push(`/checkout/${order._id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const field of ['quantityKg', 'buyerPhone', 'deliveryDistrict', 'deliveryAddress'] as const) {
          if (error.fields[field]) setError(field, { message: error.fields[field] });
        }
        // Someone else may have booked some of it. Show the latest kilos.
        if (error.status === 409) router.refresh();
      }
      toast.error(errorMessage(error));
    }
  });

  return (
    <form className={PANEL} id="order" onSubmit={submit} noValidate>
      <Heading batch={batch} />
      <Field label="Quantity (kg)" error={errors.quantityKg?.message} hint={`Whole kilos, from ${minOrderKg} to ${kg(availableKg)}`}>
        {(props) => (
          <div className="kh-row kh-g8 rounded-2xl bg-background p-1.5">
            <button type="button" className="kh-btn kh-out w-12.5 flex-none p-0!" aria-label="One kg less" disabled={quantity <= minOrderKg} onClick={() => change(-1)}><Minus className="kh-i" aria-hidden="true" /></button>
            <input {...props} className="kh-in kh-b border-0! bg-transparent! text-center text-2xl!" type="text" inputMode="numeric" {...register('quantityKg', { setValueAs: (value) => (String(value).trim() === '' ? NaN : Number(value)) })} />
            <button type="button" className="kh-btn kh-out w-12.5 flex-none p-0!" aria-label="One kg more" disabled={quantity >= availableKg} onClick={() => change(1)}><Plus className="kh-i" aria-hidden="true" /></button>
          </div>
        )}
      </Field>
      <div className="kh-two gap-3.5!">
        <Field label="Name">{(props) => <input {...props} value={user.name} readOnly />}</Field>
        <Field label="Phone" error={errors.buyerPhone?.message}>{(props) => <input {...props} type="tel" autoComplete="tel" {...register('buyerPhone')} />}</Field>
      </div>
      <Field label="Email">{(props) => <input {...props} value={user.email} readOnly />}</Field>
      <Field label="Delivery district" error={errors.deliveryDistrict?.message}>
        {(props) => <select {...props} {...register('deliveryDistrict')}><option value="">Choose a district</option>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select>}
      </Field>
      <Field label="Delivery address" error={errors.deliveryAddress?.message}>
        {(props) => <input {...props} autoComplete="street-address" placeholder="House, road and area" {...register('deliveryAddress')} />}
      </Field>
      <div className="kh-col kh-g8 border-t pt-4.5">
        <div className="kh-tot"><span className="kh-mut">{kg(quantity)} × {taka(pricePerKg)}</span><span>{taka(quantity * pricePerKg)}</span></div>
        <div className="kh-tot"><span className="kh-mut">Delivery</span><span>{taka(deliveryCharge)}</span></div>
        <div className="kh-tot mt-1.5 items-center!"><span className="kh-h4">Total</span><span className="kh-num"><RollingTaka value={quantity * pricePerKg + deliveryCharge} /></span></div>
      </div>
      <button className="kh-btn kh-ac kh-xl kh-full kh-go" disabled={isSubmitting}>{isSubmitting ? 'Placing your order…' : 'Pre-order now'}<ArrowRight className="kh-i" aria-hidden="true" /></button>
      <p className="kh-hint kh-row kh-g8"><Lock className="kh-i" aria-hidden="true" />Next: choose how to pay</p>
    </form>
  );
}
