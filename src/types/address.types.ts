export type AddressLabel = "home" | "office" | "other";

export interface Address {
  _id: string;
  label: AddressLabel;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  streetAddress: string;
  postalCode?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt?: string;
  // Legacy fallback fields if present in older records
  addressLine?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface AddressInput {
  label: AddressLabel;
  fullName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  streetAddress: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface AddressResponse {
  success: boolean;
  message: string;
  data: Address;
}

export interface AddressesResponse {
  success: boolean;
  message: string;
  data: Address[];
}