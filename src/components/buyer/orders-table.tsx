import Link from 'next/link';
import { StatusBadge } from '@/components/shared/status-badge';
import { Thumb } from '@/components/shared/farm-image';
import { date, kg, taka } from '@/lib/format';
import type { Order } from '@/lib/types';

/** An order that was never paid, and can be paid again from the checkout. */
const canPayAgain = (order: Order) => (order.status === 'pending' || order.status === 'failed') && order.paymentStatus === 'unpaid';

/** The buyer's own orders, newest first, as the reference table. */
export function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <div className="kh-tw">
      <table className="kh-t kh-stack">
        <thead>
          <tr>
            <th scope="col" className="w-[36%]">Batch</th>
            <th scope="col" className="kh-r w-[10%]">Quantity</th>
            <th scope="col" className="kh-r w-[12%]">Total</th>
            <th scope="col" className="w-[14%]">Harvest date</th>
            <th scope="col" className="w-[14%]">Order</th>
            <th scope="col" className="w-[14%]">Payment</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order._id}>
              <th scope="row">
                <span className="kh-pc">
                  <Thumb src={order.image} alt="" />
                  <span>
                    <span className="kh-b">{order.batchTitle}</span>
                    <br />
                    <span className="kh-sm kh-mut">{order.farmName}</span>
                  </span>
                </span>
              </th>
              <td className="kh-r kh-nw" data-l="Quantity">{kg(order.quantityKg)}</td>
              <td className="kh-r kh-nw kh-b" data-l="Total">{taka(order.totalAmount)}</td>
              <td className="kh-nw" data-l="Harvest date">{date(order.harvestDate)}</td>
              <td data-l="Order"><StatusBadge status={order.status} /></td>
              <td data-l="Payment">
                <StatusBadge status={order.paymentStatus} />
                {canPayAgain(order) && <Link className="kh-link ml-2" href={`/checkout/${order._id}`}>Pay now</Link>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}