import { StatusBadge } from '@/components/shared/status-badge';
import { Thumb } from '@/components/shared/farm-image';
import { date, taka } from '@/lib/format';
import type { Payment, PaymentProvider } from '@/lib/types';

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

/** The buyer's own payments, newest first, as the reference table. */
export function PaymentsTable({ payments }: { payments: Payment[] }) {
  return (
    <div className="kh-tw">
      <table className="kh-t kh-stack">
        <thead>
          <tr>
            <th scope="col" className="w-[32%]">Batch</th>
            <th scope="col" className="kh-r w-[11%]">Amount</th>
            <th scope="col" className="w-[21%]">Transaction ID</th>
            <th scope="col" className="w-[13%]">Method</th>
            <th scope="col" className="w-[11%]">Status</th>
            <th scope="col" className="w-[12%]">Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment._id}>
              <th scope="row">
                <span className="kh-pc">
                  {payment.image && <Thumb src={payment.image} alt="" />}
                  <span>
                    <span className="kh-b">{payment.batchTitle}</span>
                    <br />
                    <span className="kh-sm kh-mut">{payment.cropName}</span>
                  </span>
                </span>
              </th>
              <td className="kh-r kh-nw kh-b" data-l="Amount">{taka(payment.amount)}</td>
              <td className="kh-nw" data-l="Transaction ID">{payment.tranId}</td>
              <td data-l="Method">{methodLabel(payment.cardType, payment.provider)}</td>
              <td data-l="Status"><StatusBadge status={payment.status} /></td>
              <td className="kh-nw" data-l="Date">{date(payment.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}