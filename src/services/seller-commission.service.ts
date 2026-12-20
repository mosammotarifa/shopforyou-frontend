import { apiRequest } from "@/lib/api";
import type {
  SellerCommissionFilters,
  SellerCommissionsResponse,
} from "@/types/seller-commission.types";

export const getMyCommissions = async (
  filters: SellerCommissionFilters = {},
): Promise<SellerCommissionsResponse["data"]> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  const result = await apiRequest<SellerCommissionsResponse>(
    query ? `/seller/commissions?${query}` : "/seller/commissions",
    {
      method: "GET",
      fallbackError: "Failed to fetch seller commissions",
    },
  );
  return result.data;
};
