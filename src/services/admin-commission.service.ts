import { apiRequest } from "@/lib/api";
import type {
  AdminCommissionDetailsResponse,
  AdminCommissionFilters,
  AdminCommissionsResponse,
  UpdateCommissionStatusInput,
  UpdateCommissionStatusResponse,
} from "@/types/admin-commission.types";

export const getAllCommissions = (
  filters: AdminCommissionFilters = {},
): Promise<AdminCommissionsResponse> => {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.sellerId) params.set("sellerId", filters.sellerId);
  if (filters.storeId) params.set("storeId", filters.storeId);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const query = params.toString();
  return apiRequest<AdminCommissionsResponse>(
    query ? `/admin/commissions?${query}` : "/admin/commissions",
    {
      method: "GET",
      fallbackError: "Failed to fetch commissions",
    },
  );
};

export const getAdminCommissionDetails = (
  id: string,
): Promise<AdminCommissionDetailsResponse> =>
  apiRequest<AdminCommissionDetailsResponse>(`/admin/commissions/${id}`, {
    method: "GET",
    fallbackError: "Failed to fetch commission details",
  });

export const updateCommissionStatus = (
  id: string,
  data: UpdateCommissionStatusInput,
): Promise<UpdateCommissionStatusResponse> =>
  apiRequest<UpdateCommissionStatusResponse>(
    `/admin/commissions/${id}/status`,
    {
      method: "PATCH",
      body: data,
      fallbackError: "Failed to update commission status",
    },
  );
