export type CouponType = "percentage" | "fixed";

export interface Coupon {
  _id: string;
  code: string;
  description: string;
  type: CouponType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  usageLimit: number | null;
  usageCount: number;
  perUserLimit: number;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCouponInput {
  code: string;
  description: string;
  type: CouponType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  perUserLimit?: number;
  startsAt: string;
  expiresAt: string;
  isActive?: boolean;
}

export interface UpdateCouponInput {
  description?: string;
  discountValue?: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  perUserLimit?: number;
  startsAt?: string;
  expiresAt?: string;
  isActive?: boolean;
}

export interface AdminCouponFilters {
  page?: number;
  limit?: number;
}

export interface AdminCouponPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminCouponsResponse {
  success: boolean;
  data: {
    coupons: Coupon[];
    pagination: AdminCouponPagination;
  };
}

export interface CouponActionResponse {
  success: boolean;
  message: string;
  data?: Coupon;
}