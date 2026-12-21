import { apiRequest } from "@/lib/api";
import type {
  CheckoutInput,
  Order,
  OrderDetailsData,
  OrderFilters,
  OrderItem,
  OrderResponse,
  OrdersResponse,
} from "@/types/order.types";

function normalizeOrderItem(item: OrderItem): OrderItem {
  const price = item.price ?? item.unitPrice ?? 0;
  const total = item.total ?? item.subtotal ?? price * item.quantity;
  return {
    ...item,
    price,
    total,
  };
}

export function normalizeOrder(
  order: Order,
  fallbackItems: OrderItem[] = [],
): Order {
  const status = order.status ?? order.orderStatus ?? "pending";
  const shippingCost = order.shippingCost ?? order.shippingFee ?? 0;
  const total = order.total ?? order.totalAmount ?? 0;
  const rawItems =
    Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : fallbackItems;

  return {
    ...order,
    status,
    orderStatus: status,
    items: rawItems.map(normalizeOrderItem),
    subtotal: order.subtotal ?? 0,
    discount: order.discount ?? 0,
    shippingCost,
    total,
  };
}

function unwrapOrderPayload(payload: Order | OrderDetailsData): Order {
  if (payload && typeof payload === "object" && "order" in payload) {
    const subOrderItems = Array.isArray(payload.subOrders)
      ? payload.subOrders.flatMap((so) =>
          Array.isArray(so.items) ? so.items : [],
        )
      : [];
    return normalizeOrder(payload.order, subOrderItems);
  }
  return normalizeOrder(payload);
}

export const checkoutOrder = async (input: CheckoutInput): Promise<Order> => {
  const result = await apiRequest<OrderResponse>("/orders/checkout", {
    method: "POST",
    body: input,
    fallbackError: "Failed to place order",
  });
  return unwrapOrderPayload(result.data);
};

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

  const orders = Array.isArray(result?.data?.orders)
    ? result.data.orders.map((o) => normalizeOrder(o))
    : [];
  const pagination = result?.data?.pagination;
  const total =
    typeof pagination?.total === "number"
      ? pagination.total
      : typeof result?.data?.total === "number"
        ? result.data.total
        : orders.length;
  const page =
    typeof pagination?.page === "number"
      ? pagination.page
      : typeof result?.data?.page === "number"
        ? result.data.page
        : (filters.page ?? 1);
  const limit =
    typeof pagination?.limit === "number"
      ? pagination.limit
      : typeof result?.data?.limit === "number"
        ? result.data.limit
        : (filters.limit ?? 10);
  const totalPages =
    typeof pagination?.totalPages === "number"
      ? pagination.totalPages
      : typeof result?.data?.totalPages === "number"
        ? result.data.totalPages
        : Math.ceil(total / Math.max(1, limit));

  return {
    ...result.data,
    orders,
    total,
    page,
    limit,
    totalPages,
  };
};

export const getOrderDetails = async (orderId: string): Promise<Order> => {
  const result = await apiRequest<OrderResponse>(`/orders/${orderId}`, {
    method: "GET",
    fallbackError: "Failed to fetch order details",
  });
  return unwrapOrderPayload(result.data);
};

export const cancelMyOrder = async (orderId: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/orders/${orderId}/cancel`, {
    method: "PATCH",
    fallbackError: "Failed to cancel order",
  });
};
