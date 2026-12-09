import type { Commission, CommissionStatus } from "./commission.types";

export interface AdminCommissionFilters {
  status?: CommissionStatus;
  sellerId?: string;
  storeId?: string;
  page?: number;
  limit?: number;
}

export interface AdminCommissionSummary {
  totalGrossAmount: number;
  totalDiscountAmount: number;
  totalCommissionAmount: number;
  totalSellerEarning: number;
}

export interface AdminCommissionPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminCommissionsResponse {
  success: boolean;
  message: string;
  data: {
    commissions: Commission[];
    summary: AdminCommissionSummary;
    pagination: AdminCommissionPagination;
  };
}

export interface AdminCommissionDetailsResponse {
  success: boolean;
  message: string;
  data: {
    commission: Commission;
    order: Record<string, unknown> | null;
    subOrder: Record<string, unknown> | null;
    store: Record<string, unknown> | null;
  };
}

export type UpdateCommissionStatusInput = {
  status: Extract<CommissionStatus, "approved" | "paid" | "cancelled">;
};

export interface UpdateCommissionStatusResponse {
  success: boolean;
  message: string;
  data: Commission;
}