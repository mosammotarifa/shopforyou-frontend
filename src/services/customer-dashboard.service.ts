import { apiRequest } from "@/lib/api";
import type { CustomerDashboardResponse } from "@/types/customer-dashboard.types";

export const getCustomerDashboardStats =
  (): Promise<CustomerDashboardResponse> =>
    apiRequest<CustomerDashboardResponse>("/customer/dashboard/stats", {
      method: "GET",
      fallbackError: "Failed to fetch customer dashboard statistics",
    });
