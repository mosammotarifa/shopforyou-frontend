import { apiRequest } from "@/lib/api";
import type {
  AdminReviewActionResponse,
  AdminReviewFilters,
  AdminReviewListResponse,
  UpdateAdminReviewStatusInput,
} from "@/types/admin-review.types";

export const getAllReviews = (
  filters: AdminReviewFilters = {},
): Promise<AdminReviewListResponse> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  });

  const query = params.toString();
  return apiRequest<AdminReviewListResponse>(
    query ? `/admin/reviews?${query}` : "/admin/reviews",
    {
      method: "GET",
      fallbackError: "Admin review request failed",
    },
  );
};

export const updateAdminReviewStatus = (
  id: string,
  data: UpdateAdminReviewStatusInput,
): Promise<AdminReviewActionResponse> =>
  apiRequest<AdminReviewActionResponse>(`/admin/reviews/${id}/status`, {
    method: "PATCH",
    body: data,
    fallbackError: "Failed to update review status",
  });
