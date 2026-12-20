import { apiRequest } from "@/lib/api";
import type {
  Category,
  CategoryActionResponse,
  CategoryResponse,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/types/category.types";

export const getCategories = async (): Promise<Category[]> => {
  const result = await apiRequest<CategoryResponse>("/categories", {
    method: "GET",
    includeCredentials: false,
    fallbackError: "Failed to fetch categories",
  });
  return result.data;
};

export const createCategory = async (
  input: CreateCategoryInput,
): Promise<Category> => {
  const result = await apiRequest<CategoryActionResponse>("/categories", {
    method: "POST",
    body: input,
    fallbackError: "Failed to create category",
  });
  return result.data;
};

export const updateCategory = async (
  id: string,
  input: UpdateCategoryInput,
): Promise<Category> => {
  const result = await apiRequest<CategoryActionResponse>(`/categories/${id}`, {
    method: "PATCH",
    body: input,
    fallbackError: "Failed to update category",
  });
  return result.data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/categories/${id}`, {
    method: "DELETE",
    fallbackError: "Failed to delete category",
  });
};
