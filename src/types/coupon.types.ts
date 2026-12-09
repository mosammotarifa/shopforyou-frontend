export interface ApplyCouponInput {
  code: string;
  subtotal: number;
}

export interface AppliedCoupon {
  code: string;
  discountAmount: number;
  discountedSubtotal: number;
}

export interface ApplyCouponResponse {
  success: boolean;
  message: string;
  data: AppliedCoupon;
}