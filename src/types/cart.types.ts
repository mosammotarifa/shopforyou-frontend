export interface CartItem {
  _id: string;
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
}

export interface Cart {
  _id: string;
  customerId: string;
  items: CartItem[];
  subtotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartResponse {
  success: boolean;
  message: string;
  data: Cart;
}
