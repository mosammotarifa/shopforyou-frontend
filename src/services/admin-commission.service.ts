import type {
  AdminCommissionDetailsResponse,
  AdminCommissionFilters,
  AdminCommissionsResponse,
  UpdateCommissionStatusInput,
  UpdateCommissionStatusResponse,
} from "@/types/admin-commission.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getApiUrl = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  return API_URL;
};

export const getAllCommissions = async (
  filters: AdminCommissionFilters = {},
): Promise<AdminCommissionsResponse> => {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.sellerId) params.set("sellerId", filters.sellerId);
  if (filters.storeId) params.set("storeId", filters.storeId);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const response = await fetch(
    `${getApiUrl()}/api/admin/commissions?${params.toString()}`,
    { credentials: "include", cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch commissions");
  }

  return response.json() as Promise<AdminCommissionsResponse>;
};

export const getAdminCommissionDetails = async (
  id: string,
): Promise<AdminCommissionDetailsResponse> => {
  const response = await fetch(`${getApiUrl()}/api/admin/commissions/${id}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch commission details");
  }

  return response.json() as Promise<AdminCommissionDetailsResponse>;
};

export const updateCommissionStatus = async (
  id: string,
  data: UpdateCommissionStatusInput,
): Promise<UpdateCommissionStatusResponse> => {
  const response = await fetch(
    `${getApiUrl()}/api/admin/commissions/${id}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      cache: "no-store",
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to update commission status");
  }

  return response.json() as Promise<UpdateCommissionStatusResponse>;
};