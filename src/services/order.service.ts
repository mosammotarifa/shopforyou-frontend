import type {
  Order,
  OrderFilters,
  OrderResponse,
  OrdersResponse,
} from "@/types/order.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getAuthOptions = () => ({
  credentials: "include" as RequestCredentials,
  cache: "no-store" as RequestCache,
});

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

export const getMyOrders = async (
  filters: OrderFilters = {},
): Promise<OrdersResponse["data"]> => {
  checkAPI();

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_URL}/api/orders?${params.toString()}`,
    {
      method: "GET",
      ...getAuthOptions(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch orders");
  }

  const result = (await response.json()) as OrdersResponse;

  return result.data;
};

export const getOrderDetails = async (
  orderId: string,
): Promise<Order> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/orders/${orderId}`,
    {
      method: "GET",
      ...getAuthOptions(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch order details");
  }

  const result = (await response.json()) as OrderResponse;

  return result.data;
};

export const cancelMyOrder = async (
  orderId: string,
): Promise<void> => {
  checkAPI();

  const response = await fetch(
    `${API_URL}/api/orders/${orderId}/cancel`,
    {
      method: "PATCH",
      ...getAuthOptions(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to cancel order");
  }
};