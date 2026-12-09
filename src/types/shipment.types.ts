export type ShipmentStatus =
  | "shipped"
  | "in_transit"
  | "out_for_delivery"
  | "delivered";

export interface Shipment {
  _id: string;
  subOrderId: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl?: string;
  status: ShipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShipmentInput {
  subOrderId: string;
  courierName: string;
  trackingNumber: string;
  trackingUrl?: string;
}

export interface UpdateShipmentStatusInput {
  status: ShipmentStatus;
}