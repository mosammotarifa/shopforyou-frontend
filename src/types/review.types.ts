export interface Review {
  _id: string;
  productId: string;
  orderId?: string;
  customerId: string;
  rating: number;
  title?: string;
  comment: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  ratingCounts?: Record<number, number>;
  distribution?: Record<number, number>;
}

export interface CreateReviewInput {
  productId: string;
  orderId: string;
  rating: number;
  title: string;
  comment: string;
}

export interface ReviewsResponse {
  success: boolean;
  message?: string;
  data:
    | Review[]
    | {
        reviews: Review[];
        pagination?: {
          total: number;
          page: number;
          limit: number;
          totalPages: number;
        };
      };
}

export interface RatingSummaryResponse {
  success: boolean;
  message?: string;
  data: RatingSummary;
}

export interface ReviewResponse {
  success: boolean;
  message: string;
  data: Review;
}
