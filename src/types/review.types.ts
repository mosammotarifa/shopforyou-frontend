export interface Review {
  _id: string;
  productId: string;
  customerId: string;
  rating: number;
  comment: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  ratingCounts: Record<number, number>;
}

export interface CreateReviewInput {
  productId: string;
  rating: number;
  comment: string;
}

export interface ReviewsResponse {
  success: boolean;
  message: string;
  data: Review[];
}

export interface RatingSummaryResponse {
  success: boolean;
  message: string;
  data: RatingSummary;
}

export interface ReviewResponse {
  success: boolean;
  message: string;
  data: Review;
}