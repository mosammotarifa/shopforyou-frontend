import type { SellerDashboardResponse } from "@/types/seller-dashboard.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getSellerDashboardStats =
  async (): Promise<SellerDashboardResponse> => {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(`${API_URL}/api/seller/dashboard/stats`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result: SellerDashboardResponse | null = await response
      .json()
      .catch(() => null);

    if (!response.ok || !result) {
      throw new Error(result?.message || "Failed to fetch seller dashboard");
    }

    return result;
  };