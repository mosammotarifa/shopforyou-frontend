import type {
  InitiatePaymentInput,
  InitiatePaymentResponse,
  InitiatePaymentResult,
  Payment,
  PaymentResponse,
  PaymentsResponse,
} from "@/types/payment.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

const authOptions = {
  credentials: "include" as RequestCredentials,
  cache: "no-store" as RequestCache,
};

export const initiatePayment = async (
  input: InitiatePaymentInput,
): Promise<InitiatePaymentResult> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/payments/initiate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to initiate payment");
  }

  const result = (await response.json()) as InitiatePaymentResponse;
  return result.data;
};

export const getMyPayments = async (): Promise<Payment[]> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/payments`, {
    method: "GET",
    ...authOptions,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch payments");
  }

  const result = (await response.json()) as PaymentsResponse;
  return result.data;
};

export const getPaymentStatus = async (
  paymentId: string,
): Promise<Payment> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/payments/${paymentId}`, {
    method: "GET",
    ...authOptions,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch payment status");
  }

  const result = (await response.json()) as PaymentResponse;
  return result.data;
};