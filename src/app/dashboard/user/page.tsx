'use client';

import { ArrowRight, Truck } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';
import { WelcomeBanner } from '@/components/layout/welcome-banner';
import { DateTab } from '@/components/shared/date-tab';
import { StatusBadge } from '@/components/shared/status-badge';
import { EmptyState, LoadError, StatsSkeleton, TableSkeleton } from '@/components/shared/states';
import { useAccount } from '@/lib/auth-client';
import { kg, taka } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { cn } from '@/lib/utils';
import type { BuyerStats, Order } from '@/lib/types';

/** The buyer overview: the welcome banner, the four numbers, and the next confirmed harvests. */
export default function UserOverviewPage() {
  const { user } = useAccount();
  const stats = useApi<BuyerStats>('/user/stats');
  const orders = useApi<Order[]>('/orders/my');

  const upcoming = useMemo(
    () =>
      orders.data
        ?.filter((order) => order.status === 'confirmed' || order.status === 'dispatched')
        .sort((a, b) => a.harvestDate.localeCompare(b.harvestDate))
        .slice(0, 5) ?? null,
    [orders.data],
  );

  const next = upcoming?.[0];
  const firstName = user?.name.split(' ')[0];

  return (
    <>
      <WelcomeBanner
        title={firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        text={orders.data ? (next ? `${kg(next.quantityKg)} of ${next.batchTitle} is on its way to you.` : 'You have no delivery on the way yet.') : undefined}
      >
        <Link className="kh-btn kh-inv kh-go" href="/batches">Browse harvests<ArrowRight className="kh-i" aria-hidden="true" /></Link>
      </WelcomeBanner>

      {stats.isLoading ? (
        <StatsSkeleton />
      ) : stats.error ? (
        <LoadError error={stats.error} onRetry={() => stats.mutate()} />
      ) : stats.data && (
        <div className="kh-four">
          <div className="kh-stat"><span className="kh-mut">Total orders</span><span className="kh-num">{stats.data.totalOrders}</span></div>
          <div className="kh-stat"><span className="kh-mut">Active orders</span><span className="kh-num">{stats.data.activeOrders}</span></div>
          <div className="kh-stat"><span className="kh-mut">Total kg purchased</span><span className="kh-num">{kg(stats.data.totalKg)}</span></div>
          <div className="kh-stat kh-hero"><span className="kh-mut">Total spent</span><span className="kh-num">{taka(stats.data.totalSpent)}</span></div>
        </div>
      )}

      <div className="kh-row kh-between">
        <h2 className="kh-h3">Coming to you next</h2>
        <Link className="kh-link" href="/dashboard/user/orders">See all orders</Link>
      </div>

      {orders.isLoading ? (
        <TableSkeleton rows={4} />
      ) : orders.error ? (
        <LoadError error={orders.error} onRetry={() => orders.mutate()} />
      ) : upcoming && upcoming.length > 0 ? (
        <div className="kh-panel">
          {upcoming.map((order, index) => (
            <div key={order._id} className={cn('kh-row kh-flow px-5 py-4.5', index > 0 && 'border-t')}>
              <DateTab value={order.harvestDate} />
              <div className="kh-col kh-g4 kh-grow">
                <span className="kh-b">{order.batchTitle}</span>
                <span className="kh-sm kh-mut">{order.farmName}</span>
              </div>
              <span className="kh-b whitespace-nowrap">{kg(order.quantityKg)}</span>
              <StatusBadge status={order.status} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Truck} title="Nothing on its way yet" text="Confirmed and dispatched orders will appear here." />
      )}
    </>
  );
}