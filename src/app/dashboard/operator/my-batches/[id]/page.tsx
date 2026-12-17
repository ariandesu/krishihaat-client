'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import { StatusBadge } from '@/components/shared/status-badge';
import { taka, kg } from '@/lib/format';
import type { BatchOrders } from '@/lib/types';
import { useApi } from '@/lib/use-api';

export default function OperatorBatchOrdersPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data, error, isLoading, mutate } = useApi<BatchOrders>(id ? `/batches/${id}/orders` : null);

  if (isLoading) return <TableSkeleton rows={4} />;
  if (error) return <LoadError error={error} onRetry={() => void mutate()} />;
  if (!data) return <EmptyState title="Not found" text="This batch could not be loaded." />;

  const { batch, orders, summary } = data;

  return (
    <>
      <Link className="kh-row kh-g8 kh-mut" href="/dashboard/operator/my-batches" style={{ minHeight: '44px', alignSelf: 'flex-start' }}>
        <ArrowLeft className="kh-i" aria-hidden="true" />
        My batches
      </Link>
      <div className="kh-row kh-wrapx">
        <h1 className="kh-h1">{batch.title}</h1>
        <StatusBadge status={batch.status} />
      </div>
      <div className="kh-four">
        <div className="kh-stat"><span className="kh-sm kh-mut">Total orders</span><span className="kh-num">{summary.totalOrders}</span></div>
        <div className="kh-stat"><span className="kh-sm kh-mut">Total kg sold</span><span className="kh-num">{kg(summary.totalKgSold)}</span></div>
        <div className="kh-stat"><span className="kh-sm kh-mut">Kg left</span><span className="kh-num">{kg(summary.kgLeft)}</span></div>
        <div className="kh-stat"><span className="kh-sm kh-mut">Revenue</span><span className="kh-num">{taka(summary.revenue)}</span></div>
      </div>
      {orders.length > 0 ? (
        <div className="kh-tw">
          <table className="kh-t kh-stack">
            <thead>
              <tr>
                <th scope="col" style={{ width: '14%' }}>Buyer</th>
                <th scope="col" style={{ width: '14%' }}>Phone</th>
                <th scope="col" style={{ width: '24%' }}>Delivery</th>
                <th scope="col" style={{ width: '10%' }} className="kh-r">Quantity</th>
                <th scope="col" style={{ width: '12%' }} className="kh-r">Amount</th>
                <th scope="col" style={{ width: '13%' }}>Order</th>
                <th scope="col" style={{ width: '13%' }}>Payment</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td className="kh-b" data-l="Buyer">{order.buyerName}</td>
                  <td className="kh-nw" data-l="Phone">{order.buyerPhone}</td>
                  <td data-l="Delivery">{order.deliveryDistrict}: {order.deliveryAddress}</td>
                  <td className="kh-r kh-nw" data-l="Quantity">{kg(order.quantityKg)}</td>
                  <td className="kh-r kh-nw kh-b" data-l="Amount">{taka(order.totalAmount)}</td>
                  <td data-l="Order"><StatusBadge status={order.status} /></td>
                  <td data-l="Payment"><StatusBadge status={order.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No orders yet" text="Buyers will appear here when they order from this batch." />
      )}
    </>
  );
}
