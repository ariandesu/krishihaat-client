'use client';

import { ArrowRight, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';
import { WelcomeBanner } from '@/components/layout/welcome-banner';
import { EmptyState, LoadError, StatsSkeleton } from '@/components/shared/states';
import { useAccount } from '@/lib/auth-client';
import { taka } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import type { AdminStats, User } from '@/lib/types';

/** The admin overview: welcome banner, four stats, a bar chart, and the waiting operators. */
export default function AdminOverviewPage() {
  const { user } = useAccount();
  const stats = useApi<AdminStats>('/admin/stats');
  const users = useApi<User[]>('/admin/users?role=operator');

  const waitingOperators = useMemo(
    () => users.data?.filter((u) => !u.isVerified) ?? [],
    [users.data]
  );

  const chartData = useMemo(
    () =>
      stats.data?.revenueByCategory.map((item) => ({
        category: item.category,
        revenue: item.revenue,
      })) ?? [],
    [stats.data]
  );
  const topRevenue = Math.max(1, ...chartData.map((item) => item.revenue));

  const firstName = user?.name.split(' ')[0];

  return (
    <>
      <WelcomeBanner
        title={firstName ? `Good evening, ${firstName}` : 'Good evening'}
        text={waitingOperators.length > 0 ? `${waitingOperators.length} ${waitingOperators.length === 1 ? 'farm is' : 'farms are'} waiting for you to verify them.` : 'All operators are verified.'}
      >
        <Link className="kh-btn kh-inv kh-go" href="/dashboard/admin/users">
          Review farms<ArrowRight className="kh-i" aria-hidden="true" />
        </Link>
      </WelcomeBanner>

      {stats.isLoading ? (
        <StatsSkeleton />
      ) : stats.error ? (
        <LoadError error={stats.error} onRetry={() => stats.mutate()} />
      ) : stats.data && (
        <div className="kh-four">
          <div className="kh-stat">
            <span className="kh-sm kh-mut">Total users</span>
            <span className="kh-num">{stats.data.totalUsers}</span>
          </div>
          <div className="kh-stat">
            <span className="kh-sm kh-mut">Total operators</span>
            <span className="kh-num">{stats.data.totalOperators}</span>
            {stats.data.waitingOperators > 0 && (
              <div>
                <span className="kh-bdg kh-warn">{stats.data.waitingOperators} waiting</span>
              </div>
            )}
          </div>
          <div className="kh-stat">
            <span className="kh-sm kh-mut">Total batches</span>
            <span className="kh-num">{stats.data.totalBatches}</span>
          </div>
          <div className="kh-stat kh-hero">
            <span className="kh-sm kh-mut">Total revenue</span>
            <span className="kh-num">{taka(stats.data.totalRevenue)}</span>
          </div>
        </div>
      )}

      <div className="kh-panel kh-pad kh-col kh-g24">
        <h2 className="kh-h3">Revenue by crop category</h2>
        {stats.isLoading ? (
          <div className="kh-col kh-g8" aria-busy="true" aria-label="Loading chart">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="kh-hb">
                <span className="kh-sm">Loading…</span>
                <div style={{ height: 28, background: 'var(--ground)', borderRadius: 4 }}>
                  <div style={{ height: 28, width: '100%', background: 'var(--leaf-600)', borderRadius: 4 }} />
                </div>
                <span className="kh-sm" style={{ textAlign: 'right' }}>৳0</span>
              </div>
            ))}
          </div>
        ) : stats.error ? (
          <LoadError error={stats.error} onRetry={() => stats.mutate()} />
        ) : chartData.length > 0 ? (
          <div className="kh-col kh-g8" role="img" aria-label="Revenue by crop category bar chart">
            {chartData.map((item) => (
              <div key={item.category} className="kh-hb">
                <span className="kh-sm">{item.category}</span>
                <div style={{ height: 28, background: 'var(--ground)', borderRadius: 4 }}>
                  <div style={{ height: 28, width: `${Math.round((item.revenue / topRevenue) * 100)}%`, background: 'var(--leaf-600)', borderRadius: 4 }} />
                </div>
                <span className="kh-sm" style={{ textAlign: 'right' }}>{taka(item.revenue)}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={TrendingUp} title="No revenue data yet" text="Revenue appears here when payments are marked valid." />
        )}
      </div>

      <div className="kh-panel kh-pad">
        <div className="kh-col kh-g16">
          <h2 className="kh-h3">Waiting for verification</h2>
          {users.isLoading ? (
            <div className="kh-col kh-g16" aria-busy="true" aria-label="Loading">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="kh-row kh-between kh-wrapx">
                  <div className="kh-col kh-g4">
                    <span className="kh-sk h-5 w-48" />
                    <span className="kh-sk h-4 w-32" />
                  </div>
                  <span className="kh-sk h-10 w-24" />
                </div>
              ))}
            </div>
          ) : users.error ? (
            <LoadError error={users.error} onRetry={() => users.mutate()} />
          ) : waitingOperators.length > 0 ? (
            <ul className="kh-col kh-g16">
              {waitingOperators.map((operator) => (
                <li key={operator._id} className="kh-row kh-between kh-wrapx">
                  <div className="kh-col kh-g4">
                    <span className="kh-b">{operator.farmName ?? operator.name}</span>
                    <span className="kh-sm kh-mut">{operator.district ?? '—'}</span>
                  </div>
                  <Link className="kh-btn kh-out kh-s" href={`/dashboard/admin/users?role=operator`}>
                    Review
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={AlertCircle} title="All verified" text="Every operator has been verified." />
          )}
        </div>
      </div>
    </>
  );
}