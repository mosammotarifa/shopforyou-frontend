import { apiRequest } from "@/lib/api";
import type { SellerDashboardResponse } from "@/types/seller-dashboard.types";

export const getSellerDashboardStats = (): Promise<SellerDashboardResponse> =>
  apiRequest<SellerDashboardResponse>("/seller/dashboard/stats", {
    method: "GET",
    fallbackError: "Failed to fetch seller dashboard",
  });
