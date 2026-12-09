import type {
  SellerCommissionFilters,
  SellerCommissionsResponse,
} from "@/types/seller-commission.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getMyCommissions = async (
  filters: SellerCommissionFilters = {},
): Promise<SellerCommissionsResponse["data"]> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_URL}/api/seller/commissions?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch seller commissions");
  }

  const result = (await response.json()) as SellerCommissionsResponse;

  return result.data;
};