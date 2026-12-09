export type PaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "cancelled"
  | "refunded";

export interface Payment {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
}

export interface InitiatePaymentInput {
  orderId: string;
}

export interface InitiatePaymentResult {
  paymentId: string;
  paymentUrl: string;
}

export interface PaymentResponse {
  success: boolean;
  message: string;
  data: Payment;
}

export interface PaymentsResponse {
  success: boolean;
  message: string;
  data: Payment[];
}

export interface InitiatePaymentResponse {
  success: boolean;
  message: string;
  data: InitiatePaymentResult;
}