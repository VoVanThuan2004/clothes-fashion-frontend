import apiClient from "@/lib/api/client";
import type {
  ApiResponse,
  PageResponse,
  Product,
  ProductRequest,
  ProductSearchParams,
} from "@/lib/api/types";
import { unwrap } from "@/lib/api/unwrap";
import { ProductDetailResponse } from "@/types/product.type";

function buildSearchParams(params: ProductSearchParams) {
  const search = new URLSearchParams();
  search.set("page", String(params.page ?? 0));
  search.set("size", String(params.size ?? 15));

  const keyword = params.keyword?.trim();
  if (keyword) search.set("keyword", keyword);

  params.categoryIds?.forEach((categoryId) => {
    search.append("categoryIds", String(categoryId));
  });

  if (params.parentCategoryId !== undefined) {
    search.set("parentCategoryId", String(params.parentCategoryId));
  }

  params.brandIds?.forEach((brandId) => {
    search.append("brandIds", String(brandId));
  });

  if (params.minPrice !== undefined) {
    search.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice !== undefined) {
    search.set("maxPrice", String(params.maxPrice));
  }

  if (params.sortBy) search.set("sortBy", params.sortBy);
  if (params.direction) search.set("direction", params.direction);
  if (params.isActive !== undefined) {
    search.set("isActive", String(params.isActive));
  }

  return search;
}

function buildFormData(payload: ProductRequest, image?: File | null) {
  const formData = new FormData();
  formData.append(
    "productRequest",
    new Blob([JSON.stringify(payload)], { type: "application/json" }),
  );

  if (image) formData.append("image", image);

  return formData;
}

export function getAdminProducts(params: ProductSearchParams) {
  return unwrap<PageResponse<Product>>(
    apiClient.get<ApiResponse<PageResponse<Product>>>("/admin/products", {
      params: buildSearchParams(params),
    }),
    "Không thể tải sản phẩm.",
  );
}

export function toggleProductActive(productId: number) {
  return unwrap<boolean>(
    apiClient.put<ApiResponse<boolean>>(`/admin/products/${productId}/active`),
    "Không thể cập nhật trạng thái sản phẩm.",
  );
}

export function createProduct(payload: ProductRequest, image: File) {
  return unwrap<Product>(
    apiClient.post<ApiResponse<Product>>(
      "/products",
      buildFormData(payload, image),
    ),
    "Không thể tạo sản phẩm.",
  );
}

export function updateProduct(
  productId: number,
  payload: ProductRequest,
  image?: File | null,
) {
  return unwrap<Product>(
    apiClient.put<ApiResponse<Product>>(
      `/products/${productId}`,
      buildFormData(payload, image),
    ),
    "Không thể cập nhật sản phẩm.",
  );
}

export function deleteProduct(productId: number) {
  return unwrap<null>(
    apiClient.delete<ApiResponse<null>>(`/products/${productId}`),
    "Không thể xóa sản phẩm.",
  );
}

export function getProductDetail(productId: number) {
  return unwrap<ProductDetailResponse>(
    apiClient.get<ApiResponse<ProductDetailResponse>>(`/products/${productId}`),
    "Sản phẩm không tồn tại",
  );
}

export const productService = {
  getAdminProducts,
  toggleProductActive,
  createProduct,
  updateProduct,
  deleteProduct,
};
