import type {
  Refund,
  RefundFilters,
  RefundResponse,
  RefundsResponse,
  RequestRefundInput,
} from "@/types/refund.types";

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

export const requestRefund = async (
  input: RequestRefundInput,
): Promise<Refund> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/refunds`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to request refund");
  }

  const result = (await response.json()) as RefundResponse;
  return result.data;
};

export const getMyRefunds = async (
  filters: RefundFilters = {},
): Promise<RefundsResponse["data"]> => {
  checkAPI();

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_URL}/api/refunds?${params.toString()}`,
    {
      method: "GET",
      ...authOptions,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch refunds");
  }

  const result = (await response.json()) as RefundsResponse;
  return result.data;
};

export const getRefundDetails = async (
  refundId: string,
): Promise<Refund> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/refunds/${refundId}`, {
    method: "GET",
    ...authOptions,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch refund details");
  }

  const result = (await response.json()) as RefundResponse;
  return result.data;
};