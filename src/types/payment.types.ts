export type PaymentStatus =
  | "pending"
  | "success"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface Payment {
  _id: string;
  paymentId?: string;
  orderId: string;
  transactionId: string;
  sessionId?: string;
  method?: string;
  paymentMethod: string;
  gateway?: string;
  currency?: string;
  amount: number;
  refundedAmount?: number;
  refundPendingAmount?: number;
  status: PaymentStatus;
  stripeSessionStatus?: string;
  stripePaymentStatus?: string;
  stripeCustomerId?: string | null;
  stripeSessionId?: string;
  stripePaymentIntentId?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface InitiatePaymentInput {
  orderId: string;
}

export interface InitiatePaymentResult {
  gateway?: string;
  mode?: string;
  paymentId: string;
  orderId?: string;
  transactionId?: string;
  sessionId?: string;
  paymentUrl: string;
}

export interface VerifyStripeSessionInput {
  sessionId: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  data: Payment;
}

export interface PaymentsResponse {
  success: boolean;
  message: string;
  data:
    | Payment[]
    | {
        payments: Payment[];
        pagination?: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      };
}

export interface InitiatePaymentResponse {
  success: boolean;
  message: string;
  data: InitiatePaymentResult;
}
