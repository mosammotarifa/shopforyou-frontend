import { apiRequest } from "@/lib/api";
import type {
  AdminShipmentDetailsResponse,
  AdminShipmentFilters,
  AdminShipmentsResponse,
} from "@/types/admin-shipment.types";

export const getAllShipments = (
  filters: AdminShipmentFilters = {},
): Promise<AdminShipmentsResponse> => {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const query = params.toString();
  return apiRequest<AdminShipmentsResponse>(
    query ? `/admin/shipments?${query}` : "/admin/shipments",
    {
      method: "GET",
      fallbackError: "Failed to fetch shipments",
    },
  );
};

export const getAdminShipmentDetails = (
  id: string,
): Promise<AdminShipmentDetailsResponse> =>
  apiRequest<AdminShipmentDetailsResponse>(`/admin/shipments/${id}`, {
    method: "GET",
    fallbackError: "Failed to fetch shipment details",
  });
