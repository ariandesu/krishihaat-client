import type { BatchStatus, OrderPaymentStatus, OrderStatus, PaymentStatus } from '@/lib/constants';

type Status = BatchStatus | OrderStatus | OrderPaymentStatus | PaymentStatus | 'sold_out' | 'verified' | 'waiting' | 'active' | 'inactive';

// One tone and one label per status, shared by every page.
const STATUS: Record<Status, [tone: string, label: string]> = {
  open: ['kh-ok', 'Open'], confirmed: ['kh-ok', 'Confirmed'], paid: ['kh-ok', 'Paid'], VALID: ['kh-ok', 'VALID'], verified: ['kh-ok', 'Verified'], active: ['kh-ok', 'Active'],
  dispatched: ['kh-info', 'Dispatched'],
  delivered: ['', 'Delivered'], inactive: ['', 'Inactive'], CANCELLED: ['', 'CANCELLED'],
  cancelled: ['kh-bad', 'Cancelled'], failed: ['kh-bad', 'Failed'], FAILED: ['kh-bad', 'FAILED'],
  refund_pending: ['kh-ref', 'Refund Pending'],
  pending: ['kh-warn', 'Pending'], unpaid: ['kh-warn', 'Unpaid'], waiting: ['kh-warn', 'Waiting'],
  sold_out: ['kh-plain kh-solid', 'Sold out'],
};

export function StatusBadge({ status }: { status: Status }) {
  const [tone, label] = STATUS[status];
  return <span className={`kh-bdg ${tone}`}>{label}</span>;
}
