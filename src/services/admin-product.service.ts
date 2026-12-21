import { apiRequest } from "@/lib/api";
import { normalizeProduct } from "@/services/product.service";
import type {
  AdminProductActionResponse,
  PendingProductsResponse,
  RejectProductInput,
} from "@/types/admin-product.types";

export const getPendingProducts = async (): Promise<PendingProductsResponse> => {
  const res = await apiRequest<PendingProductsResponse>("/admin/products", {
    method: "GET",
    fallbackError: "Admin product request failed",
  });
  return {
    ...res,
    data: Array.isArray(res?.data) ? res.data.map(normalizeProduct) : [],
  };
};

export const approveProduct = (
  productId: string,
): Promise<AdminProductActionResponse> =>
  apiRequest<AdminProductActionResponse>(`/admin/products/${productId}/approve`, {
    method: "PATCH",
    fallbackError: "Failed to approve product",
  });

export const rejectProduct = (
  productId: string,
  data: RejectProductInput,
): Promise<AdminProductActionResponse> =>
  apiRequest<AdminProductActionResponse>(`/admin/products/${productId}/reject`, {
    method: "PATCH",
    body: data,
    fallbackError: "Failed to reject product",
  });
