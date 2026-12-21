import { apiRequest } from "@/lib/api";
import { normalizeOrder } from "@/services/order.service";
import type { Order, OrdersResponse } from "@/types/order.types";
import type {
  SellerOrderFilters,
  UpdateSellerOrderStatusInput,
} from "@/types/seller-order.types";

type SellerOrdersPayload = Order[] | OrdersResponse["data"];

export const getMySellerOrders = async (
  filters: SellerOrderFilters = {},
): Promise<OrdersResponse["data"]> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  const result = await apiRequest<{ data: SellerOrdersPayload }>(
    query ? `/seller/orders?${query}` : "/seller/orders",
    {
      method: "GET",
      fallbackError: "Failed to fetch seller orders",
    },
  );

  const rawData = result?.data;
  const rawOrders = Array.isArray(rawData)
    ? rawData
    : Array.isArray(rawData?.orders)
      ? rawData.orders
      : [];
  const orders = rawOrders.map((order) => normalizeOrder(order));

  const pagination = !Array.isArray(rawData) ? rawData?.pagination : undefined;
  const total =
    typeof pagination?.total === "number"
      ? pagination.total
      : !Array.isArray(rawData) && typeof rawData?.total === "number"
        ? rawData.total
        : orders.length;
  const page =
    typeof pagination?.page === "number"
      ? pagination.page
      : !Array.isArray(rawData) && typeof rawData?.page === "number"
        ? rawData.page
        : (filters.page ?? 1);
  const limit =
    typeof pagination?.limit === "number"
      ? pagination.limit
      : !Array.isArray(rawData) && typeof rawData?.limit === "number"
        ? rawData.limit
        : (filters.limit ?? 10);
  const totalPages =
    typeof pagination?.totalPages === "number"
      ? pagination.totalPages
      : !Array.isArray(rawData) && typeof rawData?.totalPages === "number"
        ? rawData.totalPages
        : Math.max(1, Math.ceil(total / Math.max(1, limit)));

  return {
    orders,
    total,
    page,
    limit,
    totalPages,
  };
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
  return normalizeOrder(result.data);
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
