import type { Store, StoreStatus } from "./store.types";

export interface AdminStoreFilters {
  status?: StoreStatus;
}

export interface AdminStoresResponse {
  success: boolean;
  message: string;
  data: Store[];
}

export interface RejectStoreInput {
  rejectionReason: string;
}

export interface AdminStoreActionResponse {
  success: boolean;
  message: string;
  data: Store;
}
