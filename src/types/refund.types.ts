export type RefundStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "processing"
  | "refunded";

export interface Refund {
  _id: string;
  orderId: string;
  paymentId: string;
  reason: string;
  description?: string;
  amount: number;
  status: RefundStatus;
  createdAt: string;
}

export interface RequestRefundInput {
  orderId: string;
  reason: string;
  description?: string;
}

export interface RefundFilters {
  page?: number;
  limit?: number;
  status?: RefundStatus;
}

export interface RefundResponse {
  success: boolean;
  message: string;
  data: Refund;
}

export interface RefundsResponse {
  success: boolean;
  message: string;
  data: {
    refunds: Refund[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}