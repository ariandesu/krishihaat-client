'use client';

import { PaymentsTable } from '@/components/buyer/payments-table';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import { useApi } from '@/lib/use-api';
import type { Payment } from '@/lib/types';

/** The payment history of the signed-in buyer. */
export default function BuyerPaymentsPage() {
  const payments = useApi<Payment[]>('/payments/my');

  return (
    <>
      <h1 className="kh-h1">Payment history</h1>
      {payments.isLoading ? (
        <TableSkeleton />
      ) : payments.error ? (
        <LoadError error={payments.error} onRetry={() => payments.mutate()} />
      ) : payments.data && payments.data.length > 0 ? (
        <PaymentsTable payments={payments.data} />
      ) : (
        <EmptyState title="No payments yet" text="Your payment history will appear here once you pay for an order." />
      )}
    </>
  );
}