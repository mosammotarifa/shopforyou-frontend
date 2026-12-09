import type {
  SellerOrderFilters,
  UpdateSellerOrderStatusInput,
} from "@/types/seller-order.types";

import type { Order } from "@/types/order.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

const authOptions = {
  credentials: "include" as RequestCredentials,
  cache: "no-store" as RequestCache,
};

export const getMySellerOrders = async (
  filters: SellerOrderFilters = {},
): Promise<Order[]> => {
  checkAPI();

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_URL}/api/seller/orders?${params.toString()}`,
    {
      method: "GET",
      ...authOptions,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch seller orders");
  }

  const result = await response.json();

  return result.data;
};

export const getSellerOrderDetails = async (
  orderId: string,
): Promise<Order> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/seller/orders/${orderId}`,
    {
      method: "GET",
      ...authOptions,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch seller order details");
  }

  const result = await response.json();

  return result.data;
};

export const updateSellerOrderStatus = async (
  orderId: string,
  input: UpdateSellerOrderStatusInput,
): Promise<void> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/seller/orders/${orderId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to update seller order status");
  }
};