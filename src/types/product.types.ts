export type ProductStatus =
  | "draft"
  | "pending_review"
  | "active"
  | "rejected";

export interface ProductVariant {
  _id: string;
  sku: string;
  attributes?: Record<string, string>;
  price: number;
  discountPrice?: number;
  stock: number;
  isActive?: boolean;
}

export interface ProductStoreSummary {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
}

export interface ProductCategorySummary {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand?: string;
  images: string[];
  status?: ProductStatus;
  averageRating?: number;
  reviewCount?: number;
  variants: ProductVariant[];
  categoryId: string;
  storeId: string;
  store?: ProductStoreSummary;
  category?: ProductCategorySummary;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductDetailsResult {
  product: Product;
  variants: ProductVariant[];
  category?: ProductCategorySummary;
  store?: ProductStoreSummary;
}

export interface ProductDetailsResponse {
  success: boolean;
  message: string;
  data: ProductDetailsResult;
}

export interface ProductFilters {
  search?: string;
  brand?: string;
  categoryId?: string;
  storeId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductResponse {
  success: boolean;
  message: string;
  data: {
    products: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    pagination?: Partial<ProductPagination>;
  };
}

export interface CreateProductInput {
  name: string;
  description: string;
  categoryId: string;
  images: string[];
  brand?: string;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  categoryId?: string;
  images?: string[];
  brand?: string;
}

export interface CreateProductVariantInput {
  productId: string;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  discountPrice?: number;
  stock: number;
}

export interface UpdateProductVariantInput {
  attributes?: Record<string, string>;
  price?: number;
  discountPrice?: number | null;
  stock?: number;
  isActive?: boolean;
}
