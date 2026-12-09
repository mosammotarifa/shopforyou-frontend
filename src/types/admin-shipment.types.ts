import type { Shipment, ShipmentStatus } from "./shipment.types";

export interface AdminShipmentFilters {
  status?: ShipmentStatus;
  page?: number;
  limit?: number;
}

export interface AdminShipmentPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminShipmentsResponse {
  success: boolean;
  data: {
    shipments: Shipment[];
    pagination: AdminShipmentPagination;
  };
}

export interface AdminShipmentDetailsResponse {
  success: boolean;
  data: {
    shipment: Shipment;
    subOrder: Record<string, unknown> | null;
    order: Record<string, unknown> | null;
  };
}