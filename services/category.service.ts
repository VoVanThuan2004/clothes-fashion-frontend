import apiClient from "@/lib/api/client";
import type {
  ApiResponse,
  Category,
  CategoryRequest,
  CategoryUpdate,
} from "@/lib/api/types";
import { unwrap } from "@/lib/api/unwrap";

export function getRootCategories() {
  return unwrap<Category[]>(
    apiClient.get<ApiResponse<Category[]>>("/categories"),
    "Không thể tải danh mục.",
  );
}

export function getCategoryChildren(categoryId: number) {
  return unwrap<Category[]>(
    apiClient.get<ApiResponse<Category[]>>(`/categories/${categoryId}/children`),
    "Không thể tải danh mục con.",
  );
}

export async function getAllCategories() {
  const roots = (await getRootCategories()) ?? [];
  const seen = new Set(roots.map((category) => category.categoryId));
  const categories = [...roots];
  let level = roots;

  while (level.length) {
    const childrenByParent = await Promise.all(
      level.map((category) => getCategoryChildren(category.categoryId)),
    );
    const next = childrenByParent
      .flatMap((children) => children ?? [])
      .filter((category) => {
        if (seen.has(category.categoryId)) return false;
        seen.add(category.categoryId);
        return true;
      });

    categories.push(...next);
    level = next;
  }

  return categories;
}

export function createCategory(payload: CategoryRequest) {
  return unwrap<Category>(
    apiClient.post<ApiResponse<Category>>("/categories", payload),
    "Không thể tạo danh mục.",
  );
}

export function updateCategory(categoryId: number, payload: CategoryUpdate) {
  return unwrap<Category>(
    apiClient.put<ApiResponse<Category>>(`/categories/${categoryId}`, payload),
    "Không thể cập nhật danh mục.",
  );
}

export function deleteCategory(categoryId: number) {
  return unwrap<null>(
    apiClient.delete<ApiResponse<null>>(`/categories/${categoryId}`),
    "Không thể xóa danh mục.",
  );
}

export const categoryService = {
  getRootCategories,
  getCategoryChildren,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
