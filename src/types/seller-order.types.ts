export type SellerOrderStatus =
  | "confirmed"
  | "processing"
  | "shipped";

export interface SellerOrderFilters {
  page?: number;
  limit?: number;
}

export interface UpdateSellerOrderStatusInput {
  status: SellerOrderStatus;
}
