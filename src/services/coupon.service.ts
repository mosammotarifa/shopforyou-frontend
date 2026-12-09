import type {
  AppliedCoupon,
  ApplyCouponInput,
  ApplyCouponResponse,
} from "@/types/coupon.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const applyCoupon = async (
  coupon: ApplyCouponInput,
): Promise<AppliedCoupon> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/coupons/apply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(coupon),
  });

  if (!response.ok) {
    throw new Error("Failed to apply coupon");
  }

  const result = (await response.json()) as ApplyCouponResponse;

  return result.data;
};
