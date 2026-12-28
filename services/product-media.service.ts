import apiClient from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import { unwrap } from "@/lib/api/unwrap";
import type {
  ProductMedia,
  ProductMediaUpdateRequest,
} from "@/types/product-media.type";

export function getProductMedia(productId: number, signal?: AbortSignal) {
  return unwrap<ProductMedia[]>(
    apiClient.get<ApiResponse<ProductMedia[]>>(
      `/admin/products/${productId}/media`,
      { signal },
    ),
    "Không thể tải media sản phẩm.",
  );
}

export function uploadProductMedia(
  productId: number,
  file: File,
  mediaType = "IMAGE",
  altText?: string,
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("mediaType", mediaType);

  if (altText !== undefined) {
    formData.append("altText", altText);
  }

  return unwrap<ProductMedia>(
    apiClient.post<ApiResponse<ProductMedia>>(
      `/admin/products/${productId}/media`,
      formData,
    ),
    "Không thể upload ảnh sản phẩm.",
  );
}

export function updateProductMedia(
  mediaId: number,
  payload: ProductMediaUpdateRequest,
) {
  return unwrap<ProductMedia>(
    apiClient.put<ApiResponse<ProductMedia>>(
      `/admin/product-media/${mediaId}`,
      payload,
    ),
    "Không thể cập nhật media sản phẩm.",
  );
}

export function deleteProductMedia(mediaId: number) {
  return unwrap<null>(
    apiClient.delete<ApiResponse<null>>(`/admin/product-media/${mediaId}`),
    "Không thể xóa media sản phẩm.",
  );
}

export const productMediaService = {
  getProductMedia,
  uploadProductMedia,
  updateProductMedia,
  deleteProductMedia,
};
