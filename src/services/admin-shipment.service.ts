import type {
  AdminShipmentDetailsResponse,
  AdminShipmentFilters,
  AdminShipmentsResponse,
} from "@/types/admin-shipment.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getApiUrl = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  return API_URL;
};

export const getAllShipments = async (
  filters: AdminShipmentFilters = {},
): Promise<AdminShipmentsResponse> => {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const response = await fetch(
    `${getApiUrl()}/api/admin/shipments?${params.toString()}`,
    { credentials: "include", cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch shipments");
  }

  return response.json() as Promise<AdminShipmentsResponse>;
};

export const getAdminShipmentDetails = async (
  id: string,
): Promise<AdminShipmentDetailsResponse> => {
  const response = await fetch(`${getApiUrl()}/api/admin/shipments/${id}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch shipment details");
  }

  return response.json() as Promise<AdminShipmentDetailsResponse>;
};