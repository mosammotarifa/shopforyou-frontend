import type {
  CreateReviewInput,
  RatingSummary,
  RatingSummaryResponse,
  Review,
  ReviewResponse,
  ReviewsResponse,
} from "@/types/review.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

export const getProductReviews = async (
  productId: string,
): Promise<Review[]> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/reviews/product/${productId}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch product reviews");
  }

  const result = (await response.json()) as ReviewsResponse;
  return result.data;
};

export const getProductRatingSummary = async (
  productId: string,
): Promise<RatingSummary> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/reviews/product/${productId}/summary`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch product rating summary");
  }

  const result = (await response.json()) as RatingSummaryResponse;
  return result.data;
};

export const createReview = async (
  review: CreateReviewInput,
): Promise<Review> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(review),
  });

  if (!response.ok) {
    throw new Error("Failed to create review");
  }

  const result = (await response.json()) as ReviewResponse;
  return result.data;
};