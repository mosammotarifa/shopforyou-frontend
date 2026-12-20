import { apiRequest } from "@/lib/api";
import type { Cart, CartResponse } from "@/types/cart.types";

export const getCart = async (): Promise<Cart> => {
  const result = await apiRequest<CartResponse>("/cart", {
    method: "GET",
    fallbackError: "Failed to fetch cart",
  });
  return result.data;
};
