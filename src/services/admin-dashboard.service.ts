import type { AdminDashboardResponse } from "@/types/admin-dashboard.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getAdminDashboardStats =
  async (): Promise<AdminDashboardResponse> => {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(`${API_URL}/api/admin/dashboard/stats`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result: AdminDashboardResponse = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to fetch admin dashboard");
    }

    return result;
  };
