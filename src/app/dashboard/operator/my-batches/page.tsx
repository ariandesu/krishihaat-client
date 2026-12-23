'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CirclePlus, CircleSlash, Edit, Truck, Trash2, PackageCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { mutate } from 'swr';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { BatchForm } from '@/components/operator/batch-form';
import { StatusBadge } from '@/components/shared/status-badge';
import { Thumb } from '@/components/shared/farm-image';
import { LoadError, TableSkeleton, EmptyState } from '@/components/shared/states';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useApi } from '@/lib/use-api';
import { kg, taka, date, dateInput } from '@/lib/format';
import { BATCH_TRANSITIONS } from '@/lib/constants';
import type { Batch, BatchStatus } from '@/lib/types';

function ActionButtons({
  batch,
  onEdit,
  onStatusChange,
  onCancel,
  onDelete,
}: {
  batch: Batch;
  onEdit: () => void;
  onStatusChange: (status: BatchStatus) => void;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const transitions = BATCH_TRANSITIONS[batch.status] ?? [];
  const sold = batch.totalKg - batch.availableKg;

  return (
    <div className="kh-row kh-g4">
      <Link className="kh-btn kh-out kh-s" href={`/dashboard/operator/my-batches/${batch._id}`}>
        View orders
      </Link>
      {batch.status === 'open' && (
        <>
          <button type="button" className="kh-ib" onClick={onEdit} aria-label="Edit" title="Edit">
            <Edit className="kh-i" aria-hidden="true" />
          </button>
          {transitions.includes('dispatched') && (
            <button type="button" className="kh-ib" onClick={() => onStatusChange('dispatched')} aria-label="Mark dispatched" title="Mark dispatched">
              <Truck className="kh-i" aria-hidden="true" />
            </button>
          )}
          {transitions.includes('cancelled') && (
            <button type="button" className="kh-ib" onClick={onCancel} aria-label="Cancel batch" title="Cancel batch">
              <CircleSlash className="kh-i" aria-hidden="true" />
            </button>
          )}
          {sold === 0 && (
            <button type="button" className="kh-ib" onClick={onDelete} aria-label="Delete" title="Delete">
              <Trash2 className="kh-i" aria-hidden="true" />
            </button>
          )}
        </>
      )}
      {batch.status === 'dispatched' && transitions.includes('delivered') && (
        <button type="button" className="kh-ib" onClick={() => onStatusChange('delivered')} aria-label="Mark delivered" title="Mark delivered">
          <PackageCheck className="kh-i" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function OperatorMyBatchesPage() {
  const batches = useApi<Batch[]>('/operator/batches');
  const [editId, setEditId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'status' | 'cancel' | 'delete';
    batch: Batch | null;
    newStatus?: BatchStatus;
  }>({ type: 'status', batch: null });

  const editBatch = batches.data?.find((batch) => batch._id === editId) ?? null;

  const handleStatusChange = (batch: Batch, newStatus: BatchStatus) => setConfirmAction({ type: 'status', batch, newStatus });
  const handleCancel = (batch: Batch) => setConfirmAction({ type: 'cancel', batch });
  const handleDelete = (batch: Batch) => setConfirmAction({ type: 'delete', batch });

  const confirm = async () => {
    if (!confirmAction.batch) return;
    const { batch, type, newStatus } = confirmAction;
    if (type === 'status' && newStatus) {
      await api(`/batches/${batch._id}/status`, { method: 'PATCH', body: { status: newStatus } });
      toast.success(`Batch marked as ${newStatus}`);
    } else if (type === 'cancel') {
      await api(`/batches/${batch._id}/status`, { method: 'PATCH', body: { status: 'cancelled' } });
      const soldKg = batch.totalKg - batch.availableKg;
      toast.success(`Batch cancelled. ${soldKg > 0 ? `${kg(soldKg)} in paid orders marked for refund.` : 'No orders were placed.'}`);
    } else if (type === 'delete') {
      await api(`/batches/${batch._id}`, { method: 'DELETE' });
      toast.success('Batch deleted');
    }
    await batches.mutate();
    await mutate('/operator/stats');
    setConfirmAction({ type: 'status', batch: null });
  };

  const soldKg = (batch: Batch) => batch.totalKg - batch.availableKg;

  return (
    <>
      <div className="kh-row kh-between kh-wrapx">
        <h1 className="kh-h1">My batches</h1>
        <Link className="kh-btn" href="/dashboard/operator/add-batch">
          <CirclePlus className="kh-i" aria-hidden="true" />
          Add batch
        </Link>
      </div>

      {batches.isLoading ? (
        <TableSkeleton rows={5} />
      ) : batches.error ? (
        <LoadError error={batches.error} onRetry={() => batches.mutate()} />
      ) : batches.data && batches.data.length > 0 ? (
        <div className="kh-tw">
          <table className="kh-t kh-stack">
            <thead>
              <tr>
                <th scope="col" style={{ width: '28%' }}>Batch</th>
                <th scope="col" style={{ width: '11%' }}>Harvest date</th>
                <th scope="col" style={{ width: '14%' }} className="kh-r">Sold</th>
                <th scope="col" style={{ width: '8%' }} className="kh-r">Price</th>
                <th scope="col" style={{ width: '11%' }}>Status</th>
                <th scope="col" style={{ width: '28%' }}>Actions</th>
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
                  <td className="kh-nw" data-l="Harvest date">{date(batch.harvestDate)}</td>
                  <td className="kh-r kh-nw" data-l="Sold">{kg(soldKg(batch))} / {kg(batch.totalKg)}</td>
                  <td className="kh-r kh-nw" data-l="Price">{taka(batch.pricePerKg)}</td>
                  <td data-l="Status"><StatusBadge status={batch.status} /></td>
                  <td data-l="Actions">
                    <ActionButtons
                      batch={batch}
                      onEdit={() => setEditId(batch._id)}
                      onStatusChange={(status) => handleStatusChange(batch, status)}
                      onCancel={() => handleCancel(batch)}
                      onDelete={() => handleDelete(batch)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={CirclePlus} title="No batches yet" text="Create your first batch to start selling.">
          <Link className="kh-btn kh-ac" href="/dashboard/operator/add-batch">Add a batch</Link>
        </EmptyState>
      )}

      <Dialog open={editBatch !== null} onOpenChange={(open) => !open && setEditId(null)}>
        <DialogContent className="kh-dlg kh-col kh-g16 max-w-140! p-7! ring-0!">
          <DialogHeader className="kh-row kh-between mb-4">
            <DialogTitle className="kh-h3">Edit batch</DialogTitle>
          </DialogHeader>
          {editBatch && (
            <BatchForm
              initialData={{
                _id: editBatch._id,
                cropId: editBatch.cropId,
                title: editBatch.title,
                description: editBatch.description,
                image: editBatch.image,
                district: editBatch.district,
                harvestDate: dateInput(editBatch.harvestDate),
                totalKg: editBatch.totalKg,
                pricePerKg: editBatch.pricePerKg,
                minOrderKg: editBatch.minOrderKg,
                deliveryCharge: editBatch.deliveryCharge,
              }}
              isEditing
              soldKg={soldKg(editBatch)}
              onSuccess={() => setEditId(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmAction.batch !== null}
        onOpenChange={(open) => !open && setConfirmAction({ type: 'status', batch: null })}
        title={
          confirmAction.type === 'delete'
            ? `Delete ${confirmAction.batch?.title}?`
            : confirmAction.type === 'cancel'
            ? 'Cancel this batch?'
            : `Mark as ${confirmAction.newStatus}?`
        }
        text={
          confirmAction.type === 'delete'
            ? 'No one has ordered from it yet. Deleting removes it for good.'
            : confirmAction.type === 'cancel'
            ? `${confirmAction.batch?.title} has ${kg(soldKg(confirmAction.batch!))} in paid orders. Cancelling marks all of them as Refund Pending. You cannot reopen the batch.`
            : `This will change the status to ${confirmAction.newStatus}. Confirmed orders will follow the batch.`
        }
        confirmLabel={
          confirmAction.type === 'delete' ? 'Delete batch' : confirmAction.type === 'cancel' ? 'Cancel batch' : `Mark ${confirmAction.newStatus}`
        }
        keepLabel="Keep batch"
        onConfirm={confirm}
      />
    </>
  );
}
