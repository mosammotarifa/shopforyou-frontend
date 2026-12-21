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

export function normalizeProduct(product: Product): Product {
  return {
    ...product,
    images: Array.isArray(product?.images) ? product.images : [],
    variants: Array.isArray(product?.variants) ? product.variants : [],
  };
}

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
  const response = await apiRequest<ProductResponse>(
    query ? `/products?${query}` : "/products",
    {
      method: "GET",
      includeCredentials: false,
      fallbackError: "Failed to fetch products",
    },
  );

  const pagination = response?.data?.pagination;
  const products = Array.isArray(response?.data?.products)
    ? response.data.products.map(normalizeProduct)
    : [];
  const total =
    typeof pagination?.total === "number"
      ? pagination.total
      : typeof response?.data?.total === "number"
        ? response.data.total
        : products.length;
  const page =
    typeof pagination?.page === "number"
      ? pagination.page
      : typeof response?.data?.page === "number"
        ? response.data.page
        : (filters.page ?? 1);
  const limit =
    typeof pagination?.limit === "number"
      ? pagination.limit
      : typeof response?.data?.limit === "number"
        ? response.data.limit
        : (filters.limit ?? 12);
  const totalPages =
    typeof pagination?.totalPages === "number"
      ? pagination.totalPages
      : typeof response?.data?.totalPages === "number"
        ? response.data.totalPages
        : Math.ceil(total / Math.max(1, limit));

  return {
    ...response,
    data: {
      ...response.data,
      products,
      total,
      page,
      limit,
      totalPages,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    },
  };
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

export const getMyProducts = async (): Promise<Product[]> => {
  const data = await sellerRequest<Product[] | { products?: Product[] }>(
    "/my-products",
    "GET",
  );
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.products)
      ? data.products
      : [];
  return list.map(normalizeProduct);
};

export const createProduct = async (
  input: CreateProductInput,
): Promise<Product> =>
  normalizeProduct(await sellerRequest<Product>("", "POST", input));

export const updateProduct = async (
  productId: string,
  input: UpdateProductInput,
): Promise<Product> =>
  normalizeProduct(
    await sellerRequest<Product>(`/${productId}`, "PATCH", input),
  );

export const deleteProduct = (productId: string): Promise<void> =>
  sellerRequest<void>(`/${productId}`, "DELETE");

export const submitProductForReview = async (
  productId: string,
): Promise<Product> =>
  normalizeProduct(
    await sellerRequest<Product>(`/${productId}/submit`, "PATCH"),
  );

export const createProductVariant = (
  input: CreateProductVariantInput,
): Promise<ProductVariant> =>
  sellerRequest<ProductVariant>("/variants", "POST", input);

export const updateProductVariant = (
  variantId: string,
  input: UpdateProductVariantInput,
): Promise<ProductVariant> =>
  sellerRequest<ProductVariant>(`/variants/${variantId}`, "PATCH", input);
