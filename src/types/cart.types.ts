export interface CartProductSummary {
  _id: string;
  name: string;
  images?: string[];
}

export interface CartVariantSummary {
  _id: string;
  sku: string;
  attributes?: Record<string, string>;
  price: number;
  discountPrice?: number;
  unitPrice?: number;
  stock: number;
}

export interface CartItem {
  _id: string;
  quantity: number;
  product?: CartProductSummary;
  variant?: CartVariantSummary;
  subtotal?: number;
  // Legacy flat fields if returned by older responses
  productId?: string;
  variantId?: string;
  price?: number;
}

export interface Cart {
  _id?: string;
  customerId?: string;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  subtotal: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddToCartInput {
  variantId: string;
  quantity: number;
}

export interface CartResponse {
  success: boolean;
  message?: string;
  data: Cart;
}
