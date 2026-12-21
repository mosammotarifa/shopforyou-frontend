import { apiRequest } from "@/lib/api";
import type {
  CreateShipmentInput,
  Shipment,
  UpdateShipmentStatusInput,
} from "@/types/shipment.types";

export const createShipment = async (
  input: CreateShipmentInput,
): Promise<Shipment> => {
  const result = await apiRequest<{ data: Shipment }>("/shipments", {
    method: "POST",
    body: input,
    fallbackError: "Failed to create shipment",
  });
  return result.data;
};

export const updateShipmentStatus = async (
  shipmentId: string,
  input: UpdateShipmentStatusInput,
): Promise<Shipment> => {
  const result = await apiRequest<{ data: Shipment }>(
    `/shipments/${shipmentId}/status`,
    {
      method: "PATCH",
      body: input,
      fallbackError: "Failed to update shipment status",
    },
  );
  return result.data;
};

export const getMyShipments = async (): Promise<Shipment[]> => {
  const result = await apiRequest<{
    data: Shipment[] | { shipments?: Shipment[] };
  }>("/shipments/my-shipments", {
    method: "GET",
    fallbackError: "Failed to fetch shipments",
  });
  const data = result?.data;
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.shipments)) return data.shipments;
  return [];
};

export const getShipmentDetails = async (
  shipmentId: string,
): Promise<Shipment> => {
  const result = await apiRequest<{ data: Shipment }>(
    `/shipments/${shipmentId}`,
    {
      method: "GET",
      fallbackError: "Failed to fetch shipment details",
    },
  );
  return result.data;
};
