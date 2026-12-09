import type { CustomerDashboardResponse } from "@/types/customer-dashboard.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getCustomerDashboardStats =
  async (): Promise<CustomerDashboardResponse> => {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(
      `${API_URL}/api/customer/dashboard/stats`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to fetch customer dashboard statistics");
    }

    return response.json() as Promise<CustomerDashboardResponse>;
  };
