import { apiRequest } from "@/lib/api";
import type {
  AdminCouponFilters,
  AdminCouponsResponse,
  CouponActionResponse,
  CreateCouponInput,
  UpdateCouponInput,
} from "@/types/admin-coupon.types";

export const getAllCoupons = (
  filters: AdminCouponFilters = {},
): Promise<AdminCouponsResponse> => {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const query = params.toString();

  return apiRequest<AdminCouponsResponse>(
    query ? `/admin/coupons?${query}` : "/admin/coupons",
    {
      method: "GET",
      fallbackError: "Failed to fetch coupons",
    },
  );
};

export const createCoupon = (
  data: CreateCouponInput,
): Promise<CouponActionResponse> =>
  apiRequest<CouponActionResponse>("/admin/coupons", {
    method: "POST",
    body: data,
    fallbackError: "Failed to create coupon",
  });

export const updateCoupon = (
  id: string,
  data: UpdateCouponInput,
): Promise<CouponActionResponse> =>
  apiRequest<CouponActionResponse>(`/admin/coupons/${id}`, {
    method: "PATCH",
    body: data,
    fallbackError: "Failed to update coupon",
  });

export const deleteCoupon = (id: string): Promise<CouponActionResponse> =>
  apiRequest<CouponActionResponse>(`/admin/coupons/${id}`, {
    method: "DELETE",
    fallbackError: "Failed to delete coupon",
  });
