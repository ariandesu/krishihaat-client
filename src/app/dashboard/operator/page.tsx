'use client';

import Link from 'next/link';
import { ArrowRight, Truck } from 'lucide-react';
import { useMemo } from 'react';
import { WelcomeBanner } from '@/components/layout/welcome-banner';
import { DateTab } from '@/components/shared/date-tab';
import { EmptyState, LoadError, StatsSkeleton } from '@/components/shared/states';
import { useAccount } from '@/lib/auth-client';
import { useApi } from '@/lib/use-api';
import { kg, taka, date } from '@/lib/format';
import type { OperatorStats, Batch } from '@/lib/types';

export default function OperatorOverviewPage() {
  const { user, isPending } = useAccount();
  const stats = useApi<OperatorStats>('/operator/stats');
  const batches = useApi<Batch[]>('/operator/batches');

  const openBatches = useMemo(
    () => batches.data?.filter((b) => b.status === 'open').sort((a, b) => a.harvestDate.localeCompare(b.harvestDate)).slice(0, 5) ?? null,
    [batches.data],
  );

  const firstName = user?.name.split(' ')[0];
  const isVerified = user?.isVerified ?? false;

  if (isPending) {
    return (
      <>
        <div className="kh-col kh-g16" aria-busy="true" aria-label="Loading">
          <span className="kh-sk block" style={{ height: 140, borderRadius: 24 }} />
          <StatsSkeleton />
          <span className="kh-sk block" style={{ height: 220, borderRadius: 24 }} />
        </div>
      </>
    );
  }

  return (
    <>
      {!isVerified && (
        <div className="kh-note">
          <svg className="kh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <p>Your account is waiting for admin verification. You can create batches after you are verified.</p>
        </div>
      )}

      <WelcomeBanner
        title={firstName ? `${isVerified ? 'Welcome back' : 'Welcome'}, ${firstName}` : isVerified ? 'Welcome back' : 'Welcome'}
        text={isVerified && openBatches?.length ? `Your next harvest is ${openBatches[0].cropName} on ${date(openBatches[0].harvestDate).split(' ')[0]} ${date(openBatches[0].harvestDate).split(' ')[1]}.` : isVerified ? 'You have no open batches yet.' : `Thanks for registering ${user?.farmName ?? 'your farm'}.`}
      >
        {isVerified && <Link className="kh-btn kh-inv kh-go" href="/dashboard/operator/add-batch">Add a batch<ArrowRight className="kh-i" aria-hidden="true" /></Link>}
      </WelcomeBanner>

      {stats.isLoading ? (
        <StatsSkeleton />
      ) : stats.error ? (
        <LoadError error={stats.error} onRetry={() => stats.mutate()} />
      ) : stats.data && (
        <div className="kh-four">
          <div className="kh-stat"><span className="kh-sm kh-mut">Total batches</span><span className="kh-num">{stats.data.totalBatches}</span></div>
          <div className="kh-stat"><span className="kh-sm kh-mut">Open batches</span><span className="kh-num">{stats.data.openBatches}</span></div>
          <div className="kh-stat"><span className="kh-sm kh-mut">Total kg sold</span><span className="kh-num">{kg(stats.data.totalKgSold)}</span></div>
          <div className="kh-stat kh-hero"><span className="kh-sm kh-mut">Total revenue</span><span className="kh-num">{taka(stats.data.totalRevenue)}</span></div>
        </div>
      )}

      <div className="kh-col kh-g16">
        <h2 className="kh-h3">Next harvests</h2>

        {batches.isLoading ? (
          <div className="kh-panel kh-col p-5" aria-busy="true" aria-label="Loading">
            {[0, 1].map((key) => (
              <div key={key} className="kh-row py-2">
                <span className="kh-sk size-13 flex-none" />
                <span className="kh-sk h-5 flex-1" />
                <span className="kh-sk h-5 w-24" />
                <span className="kh-sk h-7 w-24" />
              </div>
            ))}
          </div>
        ) : batches.error ? (
          <LoadError error={batches.error} onRetry={() => batches.mutate()} />
        ) : !isVerified ? (
          <div className="kh-panel kh-pad kh-col kh-g16" style={{ alignItems: 'center', textAlign: 'center', paddingBlock: '48px' }}>
            <span className="kh-big kh-mut" style={{ display: 'grid', placeItems: 'center', width: '64px', height: '64px', borderRadius: '50%', background: 'var(--leaf-50)' }}>
              <Truck className="kh-i" aria-hidden="true" />
            </span>
            <div className="kh-col kh-g4">
              <h2 className="kh-h3">No batches yet</h2>
              <p className="kh-mut">Once you are verified, add your first harvest here.</p>
            </div>
            <button className="kh-btn" type="button" disabled>Add a batch</button>
          </div>
        ) : openBatches && openBatches.length > 0 ? (
          <div className="kh-panel kh-pad kh-col kh-g16">
            {openBatches.map((batch, index) => (
              <div key={batch._id} className={`kh-row kh-g16 kh-stackx${index > 0 ? ' border-t pt-4' : ''}`} style={{ alignItems: 'flex-start' }}>
                <DateTab value={batch.harvestDate} />
                <div className="kh-grow kh-col kh-g8">
                  <h3 className="kh-h4">{batch.title}</h3>
                  <div className="kh-bar"><i style={{ width: `${batch.totalKg > 0 ? Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100) : 0}%` }} /></div>
                  <div className="kh-row kh-between kh-wrapx kh-g8">
                    <span className="kh-sm kh-mut">{kg(batch.totalKg - batch.availableKg)} of {kg(batch.totalKg)} sold ({batch.totalKg > 0 ? Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100) : 0}%)</span>
                    <Link className="kh-btn kh-out kh-s" href={`/dashboard/operator/my-batches/${batch._id}`}>View orders</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Truck} title="No open batches" text="Create your first batch to start selling." />
        )}
      </div>
    </>
  );
}