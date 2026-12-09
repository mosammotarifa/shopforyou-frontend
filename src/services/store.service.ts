import type {
  CreateStoreInput,
  MyStoreResponse,
  Store,
  StoreResponse,
  UpdateStoreInput,
} from "@/types/store.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const getStores = async (): Promise<Store[]> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/stores`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch stores");
  }

  const result = (await response.json()) as StoreResponse;

  return result.data;
};


export const getMyStore = async (): Promise<Store> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/stores/my-store`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch your store");
  }

  const result = (await response.json()) as MyStoreResponse;
  return result.data;
};

export const createStore = async (
  input: CreateStoreInput,
): Promise<Store> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/stores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to create store");
  }

  const result = (await response.json()) as MyStoreResponse;
  return result.data;
};

export const updateMyStore = async (
  input: UpdateStoreInput,
): Promise<Store> => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/stores/my-store`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Failed to update store");
  }

  const result = (await response.json()) as MyStoreResponse;
  return result.data;
};