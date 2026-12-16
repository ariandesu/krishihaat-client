// Keep in step with krishihaat-server/src/constants.ts
export const ROLES = ['user', 'operator', 'admin'] as const;
export const CROP_CATEGORIES = ['Fruit', 'Vegetable', 'Rice & Grain', 'Fish', 'Honey & Dairy', 'Spice'] as const;
export const BATCH_STATUSES = ['open', 'dispatched', 'delivered', 'cancelled'] as const;
export const ORDER_STATUSES = ['pending', 'confirmed', 'dispatched', 'delivered', 'failed', 'cancelled'] as const;
export const ORDER_PAYMENT_STATUSES = ['unpaid', 'paid', 'refund_pending'] as const;
export const PAYMENT_STATUSES = ['VALID', 'FAILED', 'CANCELLED'] as const;
export const PAYMENT_PROVIDERS = ['sslcommerz', 'stripe'] as const;

export type Role = (typeof ROLES)[number];
export type CropCategory = (typeof CROP_CATEGORIES)[number];
export type BatchStatus = (typeof BATCH_STATUSES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderPaymentStatus = (typeof ORDER_PAYMENT_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

/** Allowed batch status changes. Delivered and cancelled are final. */
export const BATCH_TRANSITIONS: Record<BatchStatus, readonly BatchStatus[]> = {
  open: ['dispatched', 'cancelled'],
  dispatched: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

/** The 64 districts of Bangladesh. */
export const DISTRICTS = [
  'Bagerhat',
  'Bandarban',
  'Barguna',
  'Barishal',
  'Bhola',
  'Bogura',
  'Brahmanbaria',
  'Chandpur',
  'Chapainawabganj',
  'Chattogram',
  'Chuadanga',
  'Cumilla',
  "Cox's Bazar",
  'Dhaka',
  'Dinajpur',
  'Faridpur',
  'Feni',
  'Gaibandha',
  'Gazipur',
  'Gopalganj',
  'Habiganj',
  'Jamalpur',
  'Jashore',
  'Jhalokathi',
  'Jhenaidah',
  'Joypurhat',
  'Khagrachhari',
  'Khulna',
  'Kishoreganj',
  'Kurigram',
  'Kushtia',
  'Lakshmipur',
  'Lalmonirhat',
  'Madaripur',
  'Magura',
  'Manikganj',
  'Meherpur',
  'Moulvibazar',
  'Munshiganj',
  'Mymensingh',
  'Naogaon',
  'Narail',
  'Narayanganj',
  'Narsingdi',
  'Natore',
  'Netrokona',
  'Nilphamari',
  'Noakhali',
  'Pabna',
  'Panchagarh',
  'Patuakhali',
  'Pirojpur',
  'Rajbari',
  'Rajshahi',
  'Rangamati',
  'Rangpur',
  'Satkhira',
  'Shariatpur',
  'Sherpur',
  'Sirajganj',
  'Sunamganj',
  'Sylhet',
  'Tangail',
  'Thakurgaon'
] as const;
export type District = (typeof DISTRICTS)[number];
