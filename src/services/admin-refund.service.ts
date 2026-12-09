import type {
  AdminRefundActionResponse,
  AdminRefundDetailsResponse,
  AdminRefundFilters,
  AdminRefundListResponse,
  UpdateAdminRefundStatusInput,
} from "@/types/admin-refund.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const adminRefundRequest = async <T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/admin/refunds${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result: T = await response.json();

  if (!response.ok) {
    throw new Error(
      (result as { message?: string }).message || "Admin refund request failed",
    );
  }

  return result;
};

export const getAllRefunds = (filters: AdminRefundFilters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();

  return adminRefundRequest<AdminRefundListResponse>(
    query ? `?${query}` : "",
  );
};

export const getAdminRefundDetails = (id: string) =>
  adminRefundRequest<AdminRefundDetailsResponse>(`/${id}`);

export const updateAdminRefundStatus = (
  id: string,
  data: UpdateAdminRefundStatusInput,
) =>
  adminRefundRequest<AdminRefundActionResponse>(`/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const processAdminRefund = (id: string) =>
  adminRefundRequest<AdminRefundActionResponse>(`/${id}/process`, {
    method: "POST",
  });

export const verifyAdminRefund = (id: string) =>
  adminRefundRequest<AdminRefundActionResponse>(`/${id}/verify`, {
    method: "POST",
  });
