import { apiRequest } from "@/lib/api";
import type { AdminDashboardResponse } from "@/types/admin-dashboard.types";

export const getAdminDashboardStats = (): Promise<AdminDashboardResponse> =>
  apiRequest<AdminDashboardResponse>("/admin/dashboard/stats", {
    method: "GET",
    fallbackError: "Failed to fetch admin dashboard",
  });
