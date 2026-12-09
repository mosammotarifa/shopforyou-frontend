export type CommissionStatus =
  | "pending"
  | "approved"
  | "paid"
  | "cancelled";

export interface Commission {
  _id: string;
  orderId: string;
  subOrderId?: string;
  sellerId: string;
  storeId?: string;
  grossAmount: number;
  discountAmount: number;
  commissionRate: number;
  commissionAmount: number;
  sellerEarning: number;
  status: CommissionStatus;
  createdAt: string;
  updatedAt?: string;
}
