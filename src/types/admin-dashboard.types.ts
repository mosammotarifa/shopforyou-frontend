export interface AdminDashboardUsers {
  total: number;
  customers: number;
  sellers: number;
  admins: number;
  pendingSellers: number;
}

export interface AdminDashboardStores {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  suspended: number;
}

export interface AdminDashboardProducts {
  total: number;
  active: number;
  pendingReview: number;
  draft: number;
  rejected: number;
}

export interface AdminDashboardOrders {
  total: number;
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  totalOrderVolume: number;
}

export interface AdminDashboardRevenue {
  grossCollected: number;
  totalRefunded: number;
  pendingRefundsAmount: number;
  netCollected: number;
}

export interface AdminDashboardCommissions {
  totalRecords: number;
  pendingAmount: number;
  approvedAmount: number;
  paidAmount: number;
  totalCommissionAmount: number;
  totalSellerEarning: number;
}

export interface AdminDashboardRefunds {
  total: number;
  requested: number;
  approved: number;
  processing: number;
  completed: number;
  rejected: number;
  failed: number;
}

export interface AdminDashboardReviews {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface AdminDashboardRecentOrder {
  _id: string;
  orderNumber: string;
  customerId: string;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

export interface AdminDashboardData {
  users: AdminDashboardUsers;
  stores: AdminDashboardStores;
  products: AdminDashboardProducts;
  orders: AdminDashboardOrders;
  revenue: AdminDashboardRevenue;
  commissions: AdminDashboardCommissions;
  refunds: AdminDashboardRefunds;
  reviews: AdminDashboardReviews;
  recentOrders: AdminDashboardRecentOrder[];
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  data: AdminDashboardData;
}