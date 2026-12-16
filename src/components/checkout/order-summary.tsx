import { DateTab } from '@/components/shared/date-tab';
import { FarmImage } from '@/components/shared/farm-image';
import { kg, taka } from '@/lib/format';
import type { Order } from '@/lib/types';

export function OrderSummary({ order }: { order: Order }) {
  return (
    <aside className="kh-panel kh-osum kh-col kh-g16" aria-label="Your order">
      <div className="kh-im"><FarmImage src={order.image} alt={order.cropName} sizes="350px" /><DateTab value={order.harvestDate} large /></div>
      <div className="kh-col kh-g16 px-5.5 pt-1.5 pb-5.5">
        <div><h2 className="kh-h3">{order.batchTitle}</h2><p className="kh-mut">{order.farmName}</p></div>
        <div className="kh-col kh-g8 border-t pt-4">
          <div className="kh-tot"><span className="kh-mut">{kg(order.quantityKg)} × {taka(order.pricePerKg)}</span><span>{taka(order.quantityKg * order.pricePerKg)}</span></div>
          <div className="kh-tot"><span className="kh-mut">Delivery to {order.deliveryAddress}, {order.deliveryDistrict}</span><span>{taka(order.deliveryCharge)}</span></div>
          <div className="kh-tot mt-1 items-center!"><span className="kh-h4">Total</span><span className="kh-num">{taka(order.totalAmount)}</span></div>
        </div>
        <p className="kh-sm kh-mut break-all">Order {order.tranId}</p>
      </div>
    </aside>
  );
}
