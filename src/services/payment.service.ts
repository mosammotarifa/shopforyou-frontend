import { apiRequest } from "@/lib/api";
import type {
  InitiatePaymentInput,
  InitiatePaymentResponse,
  InitiatePaymentResult,
  Payment,
  PaymentResponse,
  PaymentsResponse,
} from "@/types/payment.types";

export const initiatePayment = async (
  input: InitiatePaymentInput,
): Promise<InitiatePaymentResult> => {
  const result = await apiRequest<InitiatePaymentResponse>(
    "/payments/initiate",
    {
      method: "POST",
      body: input,
      fallbackError: "Failed to initiate payment",
    },
  );
  return result.data;
};

export const getMyPayments = async (): Promise<Payment[]> => {
  const result = await apiRequest<PaymentsResponse>("/payments", {
    method: "GET",
    fallbackError: "Failed to fetch payments",
  });
  return result.data;
};

export const getPaymentStatus = async (paymentId: string): Promise<Payment> => {
  const result = await apiRequest<PaymentResponse>(`/payments/${paymentId}`, {
    method: "GET",
    fallbackError: "Failed to fetch payment status",
  });
  return result.data;
};
