'use client';

import { Package } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import { StatusBadge } from '@/components/shared/status-badge';
import { Thumb } from '@/components/shared/farm-image';
import { useApi } from '@/lib/use-api';
import { date, kg } from '@/lib/format';
import type { Batch, BatchStatus } from '@/lib/types';
import { BATCH_STATUSES } from '@/lib/constants';

type FilterStatus = BatchStatus | 'all';

const STATUS_LABELS: Record<FilterStatus, string> = {
  all: 'All',
  open: 'Open',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

/** Chip button for status filter. */
function StatusChip({ status, active, onClick }: { status: FilterStatus; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className="kh-chip" aria-pressed={active} onClick={onClick}>
      {STATUS_LABELS[status]}
    </button>
  );
}

/** The all batches page: read-only table with status chips. */
export default function AdminBatchesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wanted = searchParams.get('status');
  const filter: FilterStatus = wanted && (BATCH_STATUSES as readonly string[]).includes(wanted) ? (wanted as BatchStatus) : 'all';

  const query = filter !== 'all' ? `?status=${filter}` : '';
  const batches = useApi<Batch[]>(`/admin/batches${query}`);

  const handleFilterChange = (status: FilterStatus) => {
    router.push(`/dashboard/admin/batches${status !== 'all' ? `?status=${status}` : ''}`);
  };

  return (
    <>
      <h1 className="kh-h1">All batches</h1>

      <div className="kh-chips" role="group" aria-label="Filter by status">
        {(['all', ...BATCH_STATUSES] as const).map((status) => (
          <StatusChip key={status} status={status} active={filter === status} onClick={() => handleFilterChange(status)} />
        ))}
      </div>

      {batches.isLoading ? (
        <TableSkeleton rows={6} />
      ) : batches.error ? (
        <LoadError error={batches.error} onRetry={() => batches.mutate()} />
      ) : batches.data && batches.data.length > 0 ? (
        <div className="kh-tw">
          <table className="kh-t kh-stack">
            <thead>
              <tr>
                <th scope="col" style={{ width: '34%' }}>Batch</th>
                <th scope="col" style={{ width: '24%' }}>Operator</th>
                <th scope="col" style={{ width: '14%' }}>Harvest date</th>
                <th scope="col" style={{ width: '14%' }} className="kh-r">Sold</th>
                <th scope="col" style={{ width: '14%' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {batches.data.map((batch) => (
                <tr key={batch._id}>
                  <th scope="row">
                    <span className="kh-pc">
                      <Thumb src={batch.image} alt="" />
                      <span>
                        <span className="kh-b">{batch.title}</span>
                        <br />
                        <span className="kh-sm kh-mut">{batch.cropName}</span>
                      </span>
                    </span>
                  </th>
                  <td data-l="Operator">{batch.farmName}</td>
                  <td className="kh-nw" data-l="Harvest date">{date(batch.harvestDate)}</td>
                  <td className="kh-r kh-nw" data-l="Sold">
                    {kg(batch.totalKg - batch.availableKg)} / {kg(batch.totalKg)}
                  </td>
                  <td data-l="Status">
                    <StatusBadge status={batch.status === 'open' && batch.availableKg <= 0 ? 'sold_out' : batch.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={Package} title="No batches found" text={filter !== 'all' ? 'Try changing the status filter.' : 'No batches have been created yet.'} />
      )}
    </>
  );
}
