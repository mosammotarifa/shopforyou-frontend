import type {
  Shipment,
  CreateShipmentInput,
  UpdateShipmentStatusInput,
} from "@/types/shipment.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

export const createShipment = async (
  input: CreateShipmentInput,
): Promise<Shipment> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/shipments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to create shipment");
  }

  const result = await response.json();
  return result.data as Shipment;
};

export const updateShipmentStatus = async (
  shipmentId: string,
  input: UpdateShipmentStatusInput,
): Promise<Shipment> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/shipments/${shipmentId}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to update shipment status");
  }

  const result = await response.json();
  return result.data as Shipment;
};

export const getMyShipments = async (): Promise<Shipment[]> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/shipments/my-shipments`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch shipments");
  }

  const result = await response.json();
  return result.data as Shipment[];
};

export const getShipmentDetails = async (
  shipmentId: string,
): Promise<Shipment> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/shipments/${shipmentId}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch shipment details");
  }

  const result = await response.json();
  return result.data as Shipment;
};