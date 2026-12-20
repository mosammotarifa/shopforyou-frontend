import { apiRequest } from "@/lib/api";
import type {
  AppliedCoupon,
  ApplyCouponInput,
  ApplyCouponResponse,
} from "@/types/coupon.types";

export const applyCoupon = async (
  coupon: ApplyCouponInput,
): Promise<AppliedCoupon> => {
  const result = await apiRequest<ApplyCouponResponse>("/coupons/apply", {
    method: "POST",
    body: coupon,
    fallbackError: "Failed to apply coupon",
  });
  return result.data;
};
