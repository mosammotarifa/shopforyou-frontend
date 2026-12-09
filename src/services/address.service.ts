import type {
  Address,
  AddressInput,
  AddressResponse,
  AddressesResponse,
} from "@/types/address.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const checkAPI = () => {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
};

const authOptions = {
  credentials: "include" as RequestCredentials,
  cache: "no-store" as RequestCache,
};

export const getMyAddresses = async (): Promise<Address[]> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/addresses`, {
    method: "GET",
    ...authOptions,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch addresses");
  }

  const result = (await response.json()) as AddressesResponse;
  return result.data;
};

export const createAddress = async (
  address: AddressInput,
): Promise<Address> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/addresses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(address),
  });

  if (!response.ok) {
    throw new Error("Failed to create address");
  }

  const result = (await response.json()) as AddressResponse;
  return result.data;
};

export const updateAddress = async (
  id: string,
  address: Partial<AddressInput>,
): Promise<Address> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/addresses/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(address),
  });

  if (!response.ok) {
    throw new Error("Failed to update address");
  }

  const result = (await response.json()) as AddressResponse;
  return result.data;
};

export const deleteAddress = async (id: string): Promise<void> => {
  checkAPI();

  const response = await fetch(`${API_URL}/api/addresses/${id}`, {
    method: "DELETE",
    ...authOptions,
  });

  if (!response.ok) {
    throw new Error("Failed to delete address");
  }
};