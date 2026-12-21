import { apiRequest } from "@/lib/api";
import {
  enrichProductsWithStores,
  getProducts,
} from "@/services/product.service";
import type {
  CreateStoreInput,
  MyStoreResponse,
  Store,
  StoreResponse,
  UpdateStoreInput,
} from "@/types/store.types";

export const getStores = async (): Promise<Store[]> => {
  try {
    const result = await apiRequest<StoreResponse>("/stores", {
      method: "GET",
      includeCredentials: false,
      fallbackError: "Failed to fetch stores",
    });
    if (Array.isArray(result.data)) {
      return result.data;
    }
  } catch {
    // Public catalog derives active storefront summaries via product details when /stores is absent.
  }

  const productRes = await getProducts({ limit: 100 });
  const { stores } = await enrichProductsWithStores(productRes.data.products);
  return stores.map((store) => ({
    _id: store._id,
    name: store.name,
    slug: store.slug,
    logo: store.logo,
    description: store.description,
    status: "approved",
    createdAt: "",
  }));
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
