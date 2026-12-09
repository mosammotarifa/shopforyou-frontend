import type { Product } from "./product.types";

export interface RejectProductInput {
  reason: string;
}

export interface AdminProductActionResponse {
  success: boolean;
  message: string;
}

export interface PendingProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
}