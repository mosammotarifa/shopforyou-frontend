import { apiRequest } from "@/lib/api";
import type {
  AdminRefundActionResponse,
  AdminRefundDetailsResponse,
  AdminRefundFilters,
  AdminRefundListResponse,
  UpdateAdminRefundStatusInput,
} from "@/types/admin-refund.types";

export const getAllRefunds = (
  filters: AdminRefundFilters = {},
): Promise<AdminRefundListResponse> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();
  return apiRequest<AdminRefundListResponse>(
    query ? `/admin/refunds?${query}` : "/admin/refunds",
    {
      method: "GET",
      fallbackError: "Admin refund request failed",
    },
  );
};

export const getAdminRefundDetails = (
  id: string,
): Promise<AdminRefundDetailsResponse> =>
  apiRequest<AdminRefundDetailsResponse>(`/admin/refunds/${id}`, {
    method: "GET",
    fallbackError: "Failed to fetch refund details",
  });

export const updateAdminRefundStatus = (
  id: string,
  data: UpdateAdminRefundStatusInput,
): Promise<AdminRefundActionResponse> =>
  apiRequest<AdminRefundActionResponse>(`/admin/refunds/${id}/status`, {
    method: "PATCH",
    body: data,
    fallbackError: "Failed to update refund status",
  });

export const processAdminRefund = (
  id: string,
): Promise<AdminRefundActionResponse> =>
  apiRequest<AdminRefundActionResponse>(`/admin/refunds/${id}/process`, {
    method: "POST",
    fallbackError: "Failed to process refund",
  });

export const verifyAdminRefund = (
  id: string,
): Promise<AdminRefundActionResponse> =>
  apiRequest<AdminRefundActionResponse>(`/admin/refunds/${id}/verify`, {
    method: "POST",
    fallbackError: "Failed to verify refund",
  });
