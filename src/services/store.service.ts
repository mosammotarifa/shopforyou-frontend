import { apiRequest } from "@/lib/api";
import type {
  CreateStoreInput,
  MyStoreResponse,
  Store,
  StoreResponse,
  UpdateStoreInput,
} from "@/types/store.types";

export const getStores = async (): Promise<Store[]> => {
  const result = await apiRequest<StoreResponse>("/stores", {
    method: "GET",
    includeCredentials: false,
    fallbackError: "Failed to fetch stores",
  });
  return result.data;
};

export const getMyStore = async (): Promise<Store> => {
  const result = await apiRequest<MyStoreResponse>("/stores/my-store", {
    method: "GET",
    fallbackError: "Failed to fetch your store",
  });
  return result.data;
};

export const createStore = async (input: CreateStoreInput): Promise<Store> => {
  const result = await apiRequest<MyStoreResponse>("/stores", {
    method: "POST",
    body: input,
    fallbackError: "Failed to create store",
  });
  return result.data;
};

export const updateMyStore = async (input: UpdateStoreInput): Promise<Store> => {
  const result = await apiRequest<MyStoreResponse>("/stores/my-store", {
    method: "PATCH",
    body: input,
    fallbackError: "Failed to update store",
  });
  return result.data;
};
