import type { Review } from "./review.types";

export type AdminReviewStatus = "pending" | "approved" | "rejected";

export interface AdminReviewFilters {
  status?: AdminReviewStatus;
  page?: number;
  limit?: number;
}

export interface AdminReviewPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminReviewListResponse {
  success: boolean;
  data: {
    reviews: Review[];
    pagination: AdminReviewPagination;
  };
}

export interface UpdateAdminReviewStatusInput {
  status: "approved" | "rejected";
}

export interface AdminReviewActionResponse {
  success: boolean;
  message: string;
}