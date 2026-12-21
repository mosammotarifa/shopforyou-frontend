export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type CheckoutPaymentMethod = "cod" | "online";

export interface CheckoutInput {
  addressId: string;
  paymentMethod: CheckoutPaymentMethod;
  couponCode?: string;
}

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: string;
  sku?: string;
  image?: string;
  quantity: number;
  price: number;
  unitPrice?: number;
  total: number;
  subtotal?: number;
}

export interface OrderSellerStore {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface OrderSellerInfo {
  sellerId: string;
  store?: OrderSellerStore;
}

export interface SubOrder {
  _id: string;
  orderId: string;
  sellerId?: string;
  storeId?: string;
  store?: OrderSellerStore;
  items: OrderItem[];
  subtotal: number;
  shippingFee?: number;
  discount?: number;
  totalAmount?: number;
  status: OrderStatus;
}

export interface OrderShippingAddress {
  fullName?: string;
  phone?: string;
  division?: string;
  district?: string;
  area?: string;
  streetAddress?: string;
}

export interface Order {
  _id: string;
  orderId?:
    | string
    | {
        _id?: string;
        orderNumber?: string;
        paymentMethod?: CheckoutPaymentMethod | string;
        paymentStatus?: string;
        address?: OrderShippingAddress;
      };
  orderNumber: string;
  status: OrderStatus;
  orderStatus?: OrderStatus;
  paymentMethod?: CheckoutPaymentMethod | string;
  paymentStatus?: string;
  address?: OrderShippingAddress;
  items: OrderItem[];
  subOrders?: SubOrder[];
  sellers?: OrderSellerInfo[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  shippingFee?: number;
  total: number;
  totalAmount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export interface OrderDetailsData {
  order: Order;
  subOrders?: SubOrder[];
  sellers?: OrderSellerInfo[];
}

export interface OrderResponse {
  success: boolean;
  message: string;
  data: Order | OrderDetailsData;
}

export interface OrdersPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface OrdersResponse {
  success: boolean;
  message: string;
  data: {
    orders: Order[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    pagination?: Partial<OrdersPagination>;
  };
}
