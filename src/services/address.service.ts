import { apiRequest } from "@/lib/api";
import type {
  Address,
  AddressInput,
  AddressResponse,
  AddressesResponse,
} from "@/types/address.types";

export const getMyAddresses = async (): Promise<Address[]> => {
  const result = await apiRequest<AddressesResponse>("/addresses", {
    method: "GET",
    fallbackError: "Failed to fetch addresses",
  });
  return result.data;
};

export const createAddress = async (address: AddressInput): Promise<Address> => {
  const result = await apiRequest<AddressResponse>("/addresses", {
    method: "POST",
    body: address,
    fallbackError: "Failed to create address",
  });
  return result.data;
};

export const updateAddress = async (
  id: string,
  address: Partial<AddressInput>,
): Promise<Address> => {
  const result = await apiRequest<AddressResponse>(`/addresses/${id}`, {
    method: "PATCH",
    body: address,
    fallbackError: "Failed to update address",
  });
  return result.data;
};

export const deleteAddress = async (id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/addresses/${id}`, {
    method: "DELETE",
    fallbackError: "Failed to delete address",
  });
};
