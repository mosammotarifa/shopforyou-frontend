import type { Refund } from "./refund.types";

export type AdminRefundStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "completed"
  | "failed";

export interface AdminRefundFilters {
  status?: AdminRefundStatus;
  orderId?: string;
  customerId?: string;
  page?: number;
  limit?: number;
}

export interface AdminRefundPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminRefundListResponse {
  success: boolean;
  message: string;
  data: {
    refunds: Refund[];
    pagination: AdminRefundPagination;
  };
}

export interface AdminRefundDetailsResponse {
  success: boolean;
  message: string;
  data: {
    refund: Refund;
    order: Record<string, unknown> | null;
    payment: Record<string, unknown> | null;
  };
}

export interface UpdateAdminRefundStatusInput {
  status: "approved" | "rejected" | "completed" | "failed";
  adminNote?: string;
  failureReason?: string;
}

export interface AdminRefundActionResponse {
  success: boolean;
  message: string;
  data?: Refund | {
    refund: Refund | null;
    gatewayStatus: string;
  } | null;
}