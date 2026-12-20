import { apiRequest } from "@/lib/api";
import type {
  CreateProductInput,
  CreateProductVariantInput,
  Product,
  ProductFilters,
  ProductResponse,
  ProductVariant,
  UpdateProductInput,
  UpdateProductVariantInput,
} from "@/types/product.types";

export const getProducts = async (
  filters: ProductFilters = {},
): Promise<ProductResponse> => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.append(key, String(value));
    }
  });

  const query = params.toString();
  return apiRequest<ProductResponse>(query ? `/products?${query}` : "/products", {
    method: "GET",
    includeCredentials: false,
    fallbackError: "Failed to fetch products",
  });
};

const sellerRequest = async <T>(
  endpoint: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: object,
): Promise<T> => {
  const result = await apiRequest<{ data: T }>(`/products${endpoint}`, {
    method,
    body,
    fallbackError: "Product request failed",
  });
  return result.data;
};

export const getMyProducts = (): Promise<Product[]> =>
  sellerRequest<Product[]>("/my-products", "GET");

export const createProduct = (input: CreateProductInput): Promise<Product> =>
  sellerRequest<Product>("", "POST", input);

export const updateProduct = (
  productId: string,
  input: UpdateProductInput,
): Promise<Product> =>
  sellerRequest<Product>(`/${productId}`, "PATCH", input);

export const deleteProduct = (productId: string): Promise<void> =>
  sellerRequest<void>(`/${productId}`, "DELETE");

export const submitProductForReview = (productId: string): Promise<Product> =>
  sellerRequest<Product>(`/${productId}/submit`, "PATCH");

export const createProductVariant = (
  input: CreateProductVariantInput,
): Promise<ProductVariant> =>
  sellerRequest<ProductVariant>("/variants", "POST", input);

export const updateProductVariant = (
  variantId: string,
  input: UpdateProductVariantInput,
): Promise<ProductVariant> =>
  sellerRequest<ProductVariant>(`/variants/${variantId}`, "PATCH", input);
