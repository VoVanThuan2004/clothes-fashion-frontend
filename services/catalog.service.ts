import type {
  ApiResponse,
  Brand,
  Category,
  CategoryNode,
  PageResponse,
  ProductListItem,
  ProductListQuery,
} from "@/lib/api/types";
import publicApiClient from "@/lib/api/public-client";
import { unwrap } from "@/lib/api/unwrap";
import { buildProductListParams } from "@/lib/utils/product-list-query";

export function getProductList(query: ProductListQuery, signal?: AbortSignal) {
  const queryString = buildProductListParams(query).toString();
  const url = queryString ? `/products?${queryString}` : "/products";

  return unwrap<PageResponse<ProductListItem>>(
    publicApiClient.get<ApiResponse<PageResponse<ProductListItem>>>(url, {
      signal,
    }),
    "Không thể tải danh sách sản phẩm.",
  );
}

export function getRootCategories(signal?: AbortSignal) {
  return unwrap<Category[]>(
    publicApiClient.get<ApiResponse<Category[]>>("/categories", { signal }),
    "Không thể tải danh mục.",
  );
}

export function getCategoryChildren(categoryId: number, signal?: AbortSignal) {
  return unwrap<Category[]>(
    publicApiClient.get<ApiResponse<Category[]>>(
      `/categories/${categoryId}/children`,
      { signal },
    ),
    "Không thể tải danh mục con.",
  );
}

export async function getCategoryTree(signal?: AbortSignal) {
  const roots = (await getRootCategories(signal)) ?? [];
  const children = await Promise.all(
    roots.map((category) => getCategoryChildren(category.categoryId, signal)),
  );

  return roots.map<CategoryNode>((category, index) => ({
    ...category,
    children: children[index] ?? [],
  }));
}

export function getBrands(signal?: AbortSignal) {
  return unwrap<Brand[]>(
    publicApiClient.get<ApiResponse<Brand[]>>("/brands", { signal }),
    "Không thể tải thương hiệu.",
  );
}

export const catalogService = {
  getProductList,
  getRootCategories,
  getCategoryChildren,
  getCategoryTree,
  getBrands,
};
