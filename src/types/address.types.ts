export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
}

export interface AddressInput {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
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