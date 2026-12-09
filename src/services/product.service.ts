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

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

export const getProducts = async (
  filters: ProductFilters = {},
): Promise<ProductResponse> => {
  checkAPI();

  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      params.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_URL}/api/products?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return (await response.json()) as ProductResponse;
};

const sellerRequest = async <T>(
  endpoint: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: object,
): Promise<T> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/products${endpoint}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include",
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error("Product request failed");
  }

  const result = await response.json();

  return result.data as T;
};

export const getMyProducts = (): Promise<Product[]> =>
  sellerRequest<Product[]>("/my-products", "GET");

export const createProduct = (
  input: CreateProductInput,
): Promise<Product> =>
  sellerRequest<Product>("", "POST", input);

export const updateProduct = (
  productId: string,
  input: UpdateProductInput,
): Promise<Product> =>
  sellerRequest<Product>(`/${productId}`, "PATCH", input);

export const deleteProduct = (productId: string): Promise<void> =>
  sellerRequest<void>(`/${productId}`, "DELETE");

export const submitProductForReview = (
  productId: string,
): Promise<Product> =>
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
