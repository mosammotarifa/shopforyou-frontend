export type StoreStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface Store {
  _id: string;
  name: string;
  slug: string;
  email?: string;
  phone?: string;
  description?: string;
  logo?: string;
  banner?: string;
  categoryId?: string;
  address?: string;
  rejectionReason?: string;
  status: StoreStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface StoreResponse {
  success: boolean;
  message: string;
  data: Store[];
}

export interface CreateStoreInput {
  name: string;
  email: string;
  phone: string;
  description: string;
  logo?: string;
  banner?: string;
  categoryId?: string;
  address?: string;
}

export type UpdateStoreInput = Partial<CreateStoreInput>;

export interface MyStoreResponse {
  success: boolean;
  message: string;
  data: Store;
}
