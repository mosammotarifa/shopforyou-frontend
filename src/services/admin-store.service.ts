import { apiRequest } from "@/lib/api";
import type {
  AdminStoreActionResponse,
  AdminStoreFilters,
  AdminStoresResponse,
  RejectStoreInput,
} from "@/types/admin-store.types";

export const getAllStores = (
  filters: AdminStoreFilters = {},
): Promise<AdminStoresResponse> => {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  const query = params.toString();

  return apiRequest<AdminStoresResponse>(
    query ? `/admin/stores?${query}` : "/admin/stores",
    {
      method: "GET",
      fallbackError: "Failed to fetch stores",
    },
  );
};

export const approveStore = (id: string): Promise<AdminStoreActionResponse> =>
  apiRequest<AdminStoreActionResponse>(`/admin/stores/${id}/approve`, {
    method: "PATCH",
    fallbackError: "Failed to approve store",
  });

export const rejectStore = (
  id: string,
  data: RejectStoreInput,
): Promise<AdminStoreActionResponse> =>
  apiRequest<AdminStoreActionResponse>(`/admin/stores/${id}/reject`, {
    method: "PATCH",
    body: data,
    fallbackError: "Failed to reject store",
  });
