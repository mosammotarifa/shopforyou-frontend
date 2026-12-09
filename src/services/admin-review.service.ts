import type {
  AdminReviewActionResponse,
  AdminReviewFilters,
  AdminReviewListResponse,
  UpdateAdminReviewStatusInput,
} from "@/types/admin-review.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const adminReviewRequest = async <T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/admin/reviews${endpoint}`, {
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
      (result as { message?: string }).message || "Admin review request failed",
    );
  }

  return result;
};

export const getAllReviews = (filters: AdminReviewFilters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();

  return adminReviewRequest<AdminReviewListResponse>(
    query ? `?${query}` : "",
  );
};

export const updateAdminReviewStatus = (
  id: string,
  data: UpdateAdminReviewStatusInput,
) =>
  adminReviewRequest<AdminReviewActionResponse>(`/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });