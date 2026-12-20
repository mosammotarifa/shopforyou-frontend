import { apiRequest } from "@/lib/api";
import type {
  Order,
  OrderFilters,
  OrderResponse,
  OrdersResponse,
} from "@/types/order.types";

export const getMyOrders = async (
  filters: OrderFilters = {},
): Promise<OrdersResponse["data"]> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  const result = await apiRequest<OrdersResponse>(
    query ? `/orders?${query}` : "/orders",
    {
      method: "GET",
      fallbackError: "Failed to fetch orders",
    },
  );
  return result.data;
};

export const getOrderDetails = async (orderId: string): Promise<Order> => {
  const result = await apiRequest<OrderResponse>(`/orders/${orderId}`, {
    method: "GET",
    fallbackError: "Failed to fetch order details",
  });
  return result.data;
};

export const cancelMyOrder = async (orderId: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/orders/${orderId}/cancel`, {
    method: "PATCH",
    fallbackError: "Failed to cancel order",
  });
};
