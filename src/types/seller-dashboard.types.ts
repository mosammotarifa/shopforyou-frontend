export interface SellerDashboardStore {
  name: string;
  slug: string;
  status: "pending" | "approved" | "rejected" | "suspended";
}

export interface SellerDashboardProducts {
  total: number;
  active: number;
  pendingReview: number;
  draft: number;
  rejected: number;
}

export interface SellerDashboardOrders {
  total: number;
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  totalSalesAmount: number;
}

export interface SellerDashboardShipments {
  total: number;
  pending: number;
  processing: number;
  shipped: number;
  inTransit: number;
  outForDelivery: number;
  delivered: number;
  failed: number;
  returned: number;
}

export interface SellerDashboardEarnings {
  totalGrossAmount: number;
  totalDiscountAmount: number;
  totalCommissionAmount: number;
  totalSellerEarning: number;
  pendingEarning: number;
  approvedEarning: number;
  paidEarning: number;
}

export interface SellerDashboardReviews {
  totalApproved: number;
  averageRating: number;
}

export interface SellerDashboardRecentOrder {
  _id: string;
  orderId: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface SellerDashboardData {
  store: SellerDashboardStore | null;
  products: SellerDashboardProducts;
  orders: SellerDashboardOrders;
  shipments: SellerDashboardShipments;
  earnings: SellerDashboardEarnings;
  reviews: SellerDashboardReviews;
  recentOrders: SellerDashboardRecentOrder[];
}

export interface SellerDashboardResponse {
  success: boolean;
  message: string;
  data: SellerDashboardData;
}