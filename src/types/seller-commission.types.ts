export interface SellerCommissionFilters {
  page?: number;
  limit?: number;
}

export interface SellerCommission {
  _id: string;
  orderId: string;
  sellerId: string;
  amount: number;
  commissionRate: number;
  status: "pending" | "paid";
  createdAt: string;
}

export interface SellerCommissionsResponse {
  success: boolean;
  message: string;
  data: {
    commissions: SellerCommission[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}