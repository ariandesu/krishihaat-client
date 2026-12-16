'use client';

import { CreditCard } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import { StatusBadge } from '@/components/shared/status-badge';
import { useApi } from '@/lib/use-api';
import { date, taka } from '@/lib/format';
import type { Batch, Payment, PaymentProvider, PaymentStatus, User } from '@/lib/types';
import { PAYMENT_STATUSES } from '@/lib/constants';

type FilterStatus = PaymentStatus | 'all';

const STATUS_LABELS: Record<FilterStatus, string> = {
  all: 'All',
  VALID: 'VALID',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
};

const methodLabel = (cardType: string | undefined, provider: PaymentProvider) => {
  if (cardType) {
    if (/bkash/i.test(cardType)) return 'bKash';
    if (/nagad/i.test(cardType)) return 'Nagad';
    if (/visa/i.test(cardType)) return 'VISA';
    if (/master/i.test(cardType)) return 'Mastercard';
    if (/amex/i.test(cardType)) return 'Amex';
    return cardType;
  }
  return provider === 'stripe' ? 'Stripe' : 'SSLCommerz';
};

/** Chip button for status filter. */
function StatusChip({ status, active, onClick }: { status: FilterStatus; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className="kh-chip" aria-pressed={active} onClick={onClick}>
      {STATUS_LABELS[status]}
    </button>
  );
}

/** The transactions page: table with status chips, total valid revenue above the table (not changing with filter). */
export default function AdminTransactionsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wanted = searchParams.get('status');
  const filter: FilterStatus = wanted && (PAYMENT_STATUSES as readonly string[]).includes(wanted) ? (wanted as PaymentStatus) : 'all';

  const query = filter !== 'all' ? `?status=${filter}` : '';
  const payments = useApi<{ payments: Payment[]; totalValidRevenue: number }>(`/admin/payments${query}`);
  const users = useApi<User[]>('/admin/users');
  const batches = useApi<Batch[]>('/admin/batches');

  const buyerNames = useMemo(() => new Map((users.data ?? []).map((user) => [user.email, user.name])), [users.data]);
  const farmNames = useMemo(
    () => new Map((batches.data ?? []).filter((batch) => batch.operatorEmail).map((batch) => [batch.operatorEmail!, batch.farmName])),
    [batches.data],
  );

  const handleFilterChange = (status: FilterStatus) => {
    router.push(`/dashboard/admin/transactions${status !== 'all' ? `?status=${status}` : ''}`);
  };

  return (
    <>
      <div className="kh-row kh-between kh-wrapx">
        <h1 className="kh-h1">Transactions</h1>
        <div className="kh-col kh-g4" style={{ textAlign: 'right' }}>
          <span className="kh-sm kh-mut">Total valid revenue</span>
          <span className="kh-num">
            {payments.data ? taka(payments.data.totalValidRevenue) : '—'}
          </span>
        </div>
      </div>

      <div className="kh-chips" role="group" aria-label="Filter by status">
        {(['all', ...PAYMENT_STATUSES] as const).map((status) => (
          <StatusChip key={status} status={status} active={filter === status} onClick={() => handleFilterChange(status)} />
        ))}
      </div>

      {payments.isLoading ? (
        <TableSkeleton rows={6} />
      ) : payments.error ? (
        <LoadError error={payments.error} onRetry={() => payments.mutate()} />
      ) : payments.data && payments.data.payments.length > 0 ? (
        <div className="kh-tw">
          <table className="kh-t kh-stack">
            <thead>
              <tr>
                <th scope="col" style={{ width: '16%' }}>Transaction ID</th>
                <th scope="col" style={{ width: '11%' }}>Buyer</th>
                <th scope="col" style={{ width: '18%' }}>Operator</th>
                <th scope="col" style={{ width: '13%' }}>Crop</th>
                <th scope="col" style={{ width: '10%' }} className="kh-r">Amount</th>
                <th scope="col" style={{ width: '9%' }}>Method</th>
                <th scope="col" style={{ width: '12%' }}>Status</th>
                <th scope="col" style={{ width: '11%' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.data.payments.map((payment) => (
                <tr key={payment._id}>
                  <th scope="row" className="kh-nw">
                    {payment.tranId}
                  </th>
                  <td data-l="Buyer">{buyerNames.get(payment.buyerEmail) ?? payment.buyerEmail}</td>
                  <td data-l="Operator">{farmNames.get(payment.operatorEmail) ?? payment.operatorEmail}</td>
                  <td data-l="Crop">{payment.cropName}</td>
                  <td className="kh-r kh-nw" data-l="Amount">
                    {taka(payment.amount)}
                  </td>
                  <td data-l="Method">{methodLabel(payment.cardType, payment.provider)}</td>
                  <td data-l="Status">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="kh-nw" data-l="Date">{date(payment.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={CreditCard} title="No transactions found" text={filter !== 'all' ? 'Try changing the status filter.' : 'No payments have been made yet.'} />
      )}
    </>
  );
}
