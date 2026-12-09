export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category[];
}
