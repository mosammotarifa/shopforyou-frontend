import { apiRequest } from "@/lib/api";
import type { AddToCartInput, Cart, CartResponse } from "@/types/cart.types";

function normalizeCart(cart?: Partial<Cart> | null): Cart {
  const items = Array.isArray(cart?.items) ? cart.items : [];
  const totalAmount =
    typeof cart?.totalAmount === "number"
      ? cart.totalAmount
      : typeof cart?.subtotal === "number"
        ? cart.subtotal
        : items.reduce((sum, item) => {
            const unit =
              item.variant?.unitPrice ??
              item.variant?.discountPrice ??
              item.variant?.price ??
              item.price ??
              0;
            return sum + (item.subtotal ?? unit * item.quantity);
          }, 0);

  const totalItems =
    typeof cart?.totalItems === "number"
      ? cart.totalItems
      : items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    ...cart,
    items,
    totalItems,
    totalAmount,
    subtotal: totalAmount,
  };
}

export const getCart = async (): Promise<Cart> => {
  const result = await apiRequest<CartResponse>("/cart", {
    method: "GET",
    fallbackError: "Failed to fetch cart",
  });
  return normalizeCart(result.data);
};

export const addToCart = async (input: AddToCartInput): Promise<void> => {
  await apiRequest<{ success: boolean; message?: string }>("/cart", {
    method: "POST",
    body: input,
    fallbackError: "Failed to add item to cart",
  });
};

export const updateCartItem = async (
  itemId: string,
  quantity: number,
): Promise<void> => {
  await apiRequest<{ success: boolean; message?: string }>(`/cart/${itemId}`, {
    method: "PATCH",
    body: { quantity },
    fallbackError: "Failed to update cart item",
  });
};

export const removeCartItem = async (itemId: string): Promise<void> => {
  await apiRequest<{ success: boolean; message?: string }>(`/cart/${itemId}`, {
    method: "DELETE",
    fallbackError: "Failed to remove item from cart",
  });
};
