'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { OrdersTable } from '@/components/buyer/orders-table';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import type { OrderStatus } from '@/lib/constants';
import { date } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import type { BatchPage, Order } from '@/lib/types';

const FILTERS: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'failed', label: 'Failed' },
];

/** The buyer's orders, with status chips that the API filters by. */
export default function BuyerOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const orders = useApi<Order[]>(status ? `/orders/my?status=${status}` : '/orders/my');

  // The empty panel names the next harvest, but only when there is truly nothing booked.
  const nothingBooked = !status && orders.data?.length === 0;
  const nextBatch = useApi<BatchPage>(nothingBooked ? '/batches?sort=harvest-asc&limit=1' : null);
  const next = nextBatch.data?.batches[0];

  return (
    <>
      <div className="kh-row kh-between kh-wrapx">
        <h1 className="kh-h1">My orders</h1>
        <Link className="kh-btn kh-out kh-s" href="/batches"><Plus className="kh-i" aria-hidden="true" />Book another harvest</Link>
      </div>

      <div className="kh-chips" role="group" aria-label="Filter by status">
        {FILTERS.map((filter) => (
          <button key={filter.value} type="button" className="kh-chip" aria-pressed={status === filter.value} onClick={() => setStatus(filter.value)}>
            {filter.label}
          </button>
        ))}
      </div>

      {orders.isLoading ? (
        <TableSkeleton />
      ) : orders.error ? (
        <LoadError error={orders.error} onRetry={() => orders.mutate()} />
      ) : !orders.data || orders.data.length === 0 ? (
        status ? (
          <EmptyState title={`No ${FILTERS.find((filter) => filter.value === status)?.label.toLowerCase()} orders`} text="Try another status." />
        ) : (
          <EmptyState
            title="You have not booked a harvest yet"
            text={next ? `The next one to be picked is ${next.cropName} from ${next.district}, on ${date(next.harvestDate)}.` : undefined}
          >
            <Link className="kh-btn" href="/batches">Browse harvests</Link>
          </EmptyState>
        )
      ) : (
        <OrdersTable orders={orders.data} />
      )}
    </>
  );
}