import { apiRequest } from "@/lib/api";
import type {
  Refund,
  RefundFilters,
  RefundResponse,
  RefundsResponse,
  RequestRefundInput,
} from "@/types/refund.types";

export const requestRefund = async (
  input: RequestRefundInput,
): Promise<Refund> => {
  const result = await apiRequest<RefundResponse>("/refunds", {
    method: "POST",
    body: input,
    fallbackError: "Failed to request refund",
  });
  return result.data;
};

export const getMyRefunds = async (
  filters: RefundFilters = {},
): Promise<RefundsResponse["data"]> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  const result = await apiRequest<RefundsResponse>(
    query ? `/refunds?${query}` : "/refunds",
    {
      method: "GET",
      fallbackError: "Failed to fetch refunds",
    },
  );
  return result.data;
};

export const getRefundDetails = async (refundId: string): Promise<Refund> => {
  const result = await apiRequest<RefundResponse>(`/refunds/${refundId}`, {
    method: "GET",
    fallbackError: "Failed to fetch refund details",
  });
  return result.data;
};
