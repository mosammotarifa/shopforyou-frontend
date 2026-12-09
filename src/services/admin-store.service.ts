import type {
  AdminStoreActionResponse,
  AdminStoreFilters,
  AdminStoresResponse,
  RejectStoreInput,
} from "@/types/admin-store.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

export const getAllStores = async (
  filters: AdminStoreFilters = {},
): Promise<AdminStoresResponse> => {
  checkAPI();

  const params = new URLSearchParams();

  if (filters.status) {
    params.set("status", filters.status);
  }

  const response = await fetch(
    `${API_URL}/api/admin/stores?${params.toString()}`,
    { credentials: "include", cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch stores");
  }

  return response.json() as Promise<AdminStoresResponse>;
};

export const approveStore = async (
  id: string,
): Promise<AdminStoreActionResponse> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/admin/stores/${id}/approve`,
    {
      method: "PATCH",
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to approve store");
  }

  return response.json() as Promise<AdminStoreActionResponse>;
};

export const rejectStore = async (
  id: string,
  data: RejectStoreInput,
): Promise<AdminStoreActionResponse> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/admin/stores/${id}/reject`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to reject store");
  }

  return response.json() as Promise<AdminStoreActionResponse>;
};
