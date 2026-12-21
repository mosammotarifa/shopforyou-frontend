import { apiRequest } from "@/lib/api";
import type {
  InitiatePaymentInput,
  InitiatePaymentResponse,
  InitiatePaymentResult,
  Payment,
  PaymentResponse,
  PaymentsResponse,
} from "@/types/payment.types";

export function normalizePayment(raw: Partial<Payment>): Payment {
  const id = raw._id ?? raw.paymentId ?? "";
  const sessionId = raw.sessionId ?? raw.stripeSessionId;
  const transactionId =
    raw.transactionId ??
    raw.stripePaymentIntentId ??
    sessionId ??
    raw.paymentId ??
    raw._id ??
    "";
  const paymentMethod = raw.paymentMethod ?? raw.method ?? raw.gateway ?? "stripe";

  const derivedStatus =
    raw.stripePaymentStatus === "paid" && raw.status === "pending"
      ? "paid"
      : (raw.status ?? "pending");

  return {
    ...raw,
    _id: id,
    paymentId: raw.paymentId ?? id,
    orderId: raw.orderId ?? "",
    transactionId,
    sessionId,
    paymentMethod,
    gateway: raw.gateway ?? "stripe",
    currency: raw.currency ?? "USD",
    amount: typeof raw.amount === "number" ? raw.amount : 0,
    status: derivedStatus,
    createdAt: raw.createdAt ?? raw.paidAt ?? "",
  };
}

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

export const verifyStripeSession = async (
  sessionId: string,
): Promise<Payment> => {
  const result = await apiRequest<PaymentResponse>("/payments/verify-session", {
    method: "POST",
    body: { sessionId },
    fallbackError: "Failed to verify Stripe payment session",
  });
  return normalizePayment(result.data);
};

export const getMyPayments = async (): Promise<Payment[]> => {
  const result = await apiRequest<PaymentsResponse>("/payments", {
    method: "GET",
    fallbackError: "Failed to fetch payments",
  });
  if (Array.isArray(result?.data)) {
    return result.data.map(normalizePayment);
  }
  if (result?.data && Array.isArray(result.data.payments)) {
    return result.data.payments.map(normalizePayment);
  }
  return [];
};

export const getPaymentStatus = async (paymentId: string): Promise<Payment> => {
  const result = await apiRequest<PaymentResponse>(`/payments/${paymentId}`, {
    method: "GET",
    fallbackError: "Failed to fetch payment status",
  });
  return normalizePayment(result.data);
};
