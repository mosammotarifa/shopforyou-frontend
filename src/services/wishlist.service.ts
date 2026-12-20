import { apiRequest } from "@/lib/api";
import type { Wishlist, WishlistResponse } from "@/types/wishlist.types";

export const getWishlist = async (): Promise<Wishlist> => {
  const result = await apiRequest<WishlistResponse>("/wishlist", {
    method: "GET",
    fallbackError: "Failed to fetch wishlist",
  });
  return result.data;
};

export const addToWishlist = async (productId: string): Promise<void> => {
  await apiRequest<{ success: boolean }>("/wishlist", {
    method: "POST",
    body: { productId },
    fallbackError: "Failed to add product to wishlist",
  });
};

export const removeFromWishlist = async (productId: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/wishlist/${productId}`, {
    method: "DELETE",
    fallbackError: "Failed to remove product from wishlist",
  });
};
