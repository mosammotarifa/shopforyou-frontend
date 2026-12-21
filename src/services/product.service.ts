import { apiRequest } from "@/lib/api";
import type {
  CreateProductInput,
  CreateProductVariantInput,
  Product,
  ProductDetailsResponse,
  ProductDetailsResult,
  ProductFilters,
  ProductResponse,
  ProductStoreSummary,
  ProductVariant,
  UpdateProductInput,
  UpdateProductVariantInput,
} from "@/types/product.types";

const storeSummaryCache = new Map<string, ProductStoreSummary>();

export function normalizeProduct(product: Product): Product {
  const cachedStore = product?.storeId
    ? storeSummaryCache.get(product.storeId)
    : undefined;
  return {
    ...product,
    images: Array.isArray(product?.images) ? product.images : [],
    variants: Array.isArray(product?.variants) ? product.variants : [],
    store: product?.store ?? cachedStore,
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

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export const getProductDetails = async (
  idOrSlug: string,
): Promise<ProductDetailsResult> => {
  let targetId = idOrSlug;

  if (!OBJECT_ID_RE.test(idOrSlug)) {
    const listRes = await getProducts({ limit: 100 });
    const matched = listRes.data.products.find(
      (p) => p.slug === idOrSlug || p._id === idOrSlug,
    );
    if (!matched) {
      throw new Error("Product not found");
    }
    targetId = matched._id;
  }

  const res = await apiRequest<ProductDetailsResponse>(`/products/${targetId}`, {
    method: "GET",
    includeCredentials: false,
    fallbackError: "Failed to fetch product details",
  });

  const payload = res.data;
  if (payload.store?._id) {
    storeSummaryCache.set(payload.store._id, payload.store);
  }

  const variants = Array.isArray(payload.variants)
    ? payload.variants
    : Array.isArray(payload.product?.variants)
      ? payload.product.variants
      : [];

  const product = normalizeProduct({
    ...payload.product,
    variants,
    store: payload.store,
    category: payload.category,
  });

  return {
    ...payload,
    product,
    variants,
  };
};

export const enrichProductsWithStores = async (
  products: Product[],
): Promise<{
  products: Product[];
  stores: ProductStoreSummary[];
}> => {
  const repByStoreId = new Map<string, string>();
  for (const product of products) {
    if (product.store?._id) {
      storeSummaryCache.set(product.store._id, product.store);
    } else if (
      product.storeId &&
      !storeSummaryCache.has(product.storeId) &&
      !repByStoreId.has(product.storeId)
    ) {
      repByStoreId.set(product.storeId, product._id);
    }
  }

  if (repByStoreId.size > 0) {
    await Promise.all(
      Array.from(repByStoreId.values()).map((productId) =>
        getProductDetails(productId).catch(() => null),
      ),
    );
  }

  const enriched = products.map((product) => ({
    ...product,
    store:
      product.store ??
      (product.storeId ? storeSummaryCache.get(product.storeId) : undefined),
  }));

  const storeMap = new Map<string, ProductStoreSummary>();
  for (const product of enriched) {
    if (product.store?._id) {
      storeMap.set(product.store._id, product.store);
    }
  }

  return {
    products: enriched,
    stores: Array.from(storeMap.values()),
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
