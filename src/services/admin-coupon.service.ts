import type {
  AdminCouponFilters,
  AdminCouponsResponse,
  CreateCouponInput,
  UpdateCouponInput,
  CouponActionResponse,
} from "@/types/admin-coupon.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getApiUrl = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  return API_URL;
};

export const getAllCoupons = async (
  filters: AdminCouponFilters = {},
): Promise<AdminCouponsResponse> => {
  const params = new URLSearchParams();

  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));

  const response = await fetch(
    `${getApiUrl()}/api/admin/coupons?${params.toString()}`,
    { credentials: "include", cache: "no-store" },
  );

  if (!response.ok) throw new Error("Failed to fetch coupons");

  return response.json() as Promise<AdminCouponsResponse>;
};

export const createCoupon = async (
  data: CreateCouponInput,
): Promise<CouponActionResponse> => {
  const response = await fetch(`${getApiUrl()}/api/admin/coupons`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Failed to create coupon");

  return response.json() as Promise<CouponActionResponse>;
};

export const updateCoupon = async (
  id: string,
  data: UpdateCouponInput,
): Promise<CouponActionResponse> => {
  const response = await fetch(`${getApiUrl()}/api/admin/coupons/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    cache: "no-store",
    body: JSON.stringify(data),
  });

  if (!response.ok) throw new Error("Failed to update coupon");

  return response.json() as Promise<CouponActionResponse>;
};

export const deleteCoupon = async (
  id: string,
): Promise<CouponActionResponse> => {
  const response = await fetch(`${getApiUrl()}/api/admin/coupons/${id}`, {
    method: "DELETE",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Failed to delete coupon");

  return response.json() as Promise<CouponActionResponse>;
};
