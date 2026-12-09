import type {
  PendingProductsResponse,
  RejectProductInput,
  AdminProductActionResponse,
} from "@/types/admin-product.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const adminProductRequest = async <T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/admin/products${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result: T = await response.json();

  if (!response.ok) {
    throw new Error(
      (result as { message?: string }).message ||
        "Admin product request failed",
    );
  }

  return result;
};

export const getPendingProducts = () =>
  adminProductRequest<PendingProductsResponse>("");

export const approveProduct = (productId: string) =>
  adminProductRequest<AdminProductActionResponse>(
    `/${productId}/approve`,
    { method: "PATCH" },
  );

export const rejectProduct = (
  productId: string,
  data: RejectProductInput,
) =>
  adminProductRequest<AdminProductActionResponse>(
    `/${productId}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
  );