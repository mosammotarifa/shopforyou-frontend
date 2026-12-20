import { apiRequest } from "@/lib/api";
import type {
  CreateReviewInput,
  RatingSummary,
  RatingSummaryResponse,
  Review,
  ReviewResponse,
  ReviewsResponse,
} from "@/types/review.types";

export const getProductReviews = async (
  productId: string,
): Promise<Review[]> => {
  const result = await apiRequest<ReviewsResponse>(
    `/reviews/product/${productId}`,
    {
      method: "GET",
      includeCredentials: false,
      fallbackError: "Failed to fetch product reviews",
    },
  );
  return result.data;
};

export const getProductRatingSummary = async (
  productId: string,
): Promise<RatingSummary> => {
  const result = await apiRequest<RatingSummaryResponse>(
    `/reviews/product/${productId}/summary`,
    {
      method: "GET",
      includeCredentials: false,
      fallbackError: "Failed to fetch product rating summary",
    },
  );
  return result.data;
};

export const createReview = async (
  review: CreateReviewInput,
): Promise<Review> => {
  const result = await apiRequest<ReviewResponse>("/reviews", {
    method: "POST",
    body: review,
    fallbackError: "Failed to create review",
  });
  return result.data;
};
