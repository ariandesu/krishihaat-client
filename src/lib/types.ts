import type { BatchStatus, CropCategory, District, OrderPaymentStatus, OrderStatus, PaymentProvider, PaymentStatus, Role } from './constants';

export type { BatchStatus, CropCategory, District, OrderPaymentStatus, OrderStatus, PaymentProvider, PaymentStatus, Role };

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  phone?: string | null;
  district?: District | null;
  address?: string | null;
  farmName?: string | null;
  isVerified: boolean;
};

export type Crop = { _id: string; name: string; category: CropCategory; image: string; season: string; description: string; isActive: boolean; createdAt: string };

export type Batch = {
  _id: string; cropId: string; cropName: string; category: CropCategory; title: string; description: string; image: string; district: District;
  harvestDate: string; totalKg: number; availableKg: number; pricePerKg: number; minOrderKg: number; deliveryCharge: number; status: BatchStatus;
  operatorName: string; farmName: string; createdAt: string;
  /** Only present for the operator and the admin. */
  operatorEmail?: string;
};

export type Order = {
  _id: string; batchId: string; batchTitle: string; cropName: string; image: string; harvestDate: string; operatorEmail: string; farmName: string;
  buyerName: string; buyerEmail: string; buyerPhone: string; deliveryAddress: string; deliveryDistrict: District; quantityKg: number; pricePerKg: number;
  deliveryCharge: number; totalAmount: number; status: OrderStatus; paymentStatus: OrderPaymentStatus; tranId: string; createdAt: string;
};

export type Payment = {
  _id: string; orderId: string; batchId: string; tranId: string; valId?: string; amount: number; currency: 'BDT'; status: PaymentStatus;
  cardType?: string; provider: PaymentProvider; buyerEmail: string; operatorEmail: string; cropName: string; createdAt: string;
  /** Only present in the buyer's own list. */
  batchTitle?: string; image?: string;
};

export type User = Omit<SessionUser, 'id'> & { _id: string; createdAt: string };
export type BuyerStats = { totalOrders: number; activeOrders: number; totalKg: number; totalSpent: number };
export type OperatorStats = { totalBatches: number; openBatches: number; totalKgSold: number; totalRevenue: number };
export type AdminStats = { totalUsers: number; totalOperators: number; waitingOperators: number; totalBatches: number; totalRevenue: number; revenueByCategory: { category: CropCategory; revenue: number }[] };
export type BatchOrders = { batch: Batch; orders: Order[]; summary: { totalOrders: number; totalKgSold: number; kgLeft: number; revenue: number } };

export type BatchPage = { batches: Batch[]; total: number; page: number; totalPages: number };
export type ApiErrorBody = { message: string; fields?: Record<string, string> };
