import { apiRequest } from "@/lib/api";
import type { Order } from "@/types/order.types";
import type {
  SellerOrderFilters,
  UpdateSellerOrderStatusInput,
} from "@/types/seller-order.types";

export const getMySellerOrders = async (
  filters: SellerOrderFilters = {},
): Promise<Order[]> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  const result = await apiRequest<{ data: Order[] }>(
    query ? `/seller/orders?${query}` : "/seller/orders",
    {
      method: "GET",
      fallbackError: "Failed to fetch seller orders",
    },
  );
  return result.data;
};

export const getSellerOrderDetails = async (
  orderId: string,
): Promise<Order> => {
  const result = await apiRequest<{ data: Order }>(
    `/seller/orders/${orderId}`,
    {
      method: "GET",
      fallbackError: "Failed to fetch seller order details",
    },
  );
  return result.data;
};

export const updateSellerOrderStatus = async (
  orderId: string,
  input: UpdateSellerOrderStatusInput,
): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/seller/orders/${orderId}/status`, {
    method: "PATCH",
    body: input,
    fallbackError: "Failed to update seller order status",
  });
};
