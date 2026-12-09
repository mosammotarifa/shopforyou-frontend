export interface CustomerDashboardStats {
  orders: {
    total: number;
    pending: number;
    confirmed: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    totalSpent: number;
    totalDiscountSaved: number;
  };

  payments: {
    totalPaid: number;
    totalRefunded: number;
    pendingRefundsAmount: number;
    netSpent: number;
  };

  refunds: {
    total: number;
    requested: number;
    approved: number;
    processing: number;
    completed: number;
    rejected: number;
    failed: number;
  };

  reviews: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };

  cart: {
    itemCount: number;
    totalQuantity: number;
  };

  wishlist: {
    itemCount: number;
  };

  addresses: {
    total: number;
  };

  recentOrders: {
    _id: string;
    orderNumber: string;
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: string;
    orderStatus: string;
    createdAt: string;
  }[];
}

export interface CustomerDashboardResponse {
  success: boolean;
  message: string;
  data: CustomerDashboardStats;
}
