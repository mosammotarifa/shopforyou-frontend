import type {
  Wishlist,
  WishlistResponse,
} from "@/types/wishlist.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getAuthOptions = () => ({
  credentials: "include" as RequestCredentials,
  cache: "no-store" as RequestCache,
});

export const getWishlist = async (): Promise<Wishlist> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/wishlist`,
    {
      method: "GET",
      ...getAuthOptions(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch wishlist");
  }

  const result = (await response.json()) as WishlistResponse;

  return result.data;
};

export const addToWishlist = async (
  productId: string,
): Promise<void> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/wishlist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ productId }),
  });

  if (!response.ok) {
    throw new Error("Failed to add product to wishlist");
  }
};

export const removeFromWishlist = async (
  productId: string,
): Promise<void> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/wishlist/${productId}`,
    {
      method: "DELETE",
      ...getAuthOptions(),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to remove product from wishlist");
  }
};