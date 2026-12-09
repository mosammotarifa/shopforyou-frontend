import type { Cart, CartResponse } from "@/types/cart.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getCart = async (): Promise<Cart> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/cart`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch cart");
  }

  const result = (await response.json()) as CartResponse;

  return result.data;
};