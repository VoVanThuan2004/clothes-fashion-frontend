import apiClient from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import { getApiError, unwrap } from "@/lib/api/unwrap";
import type {
  AssignProductVariantMediaRequest,
  GenerateVariantsRequest,
  ProductVariantCreateRequest,
  ProductVariantDetail,
  ProductVariantMedia,
  ProductVariantUpdateRequest,
  UpdateInventoryRequest,
} from "@/types/product-variant.type";

type NoContentResponse = {
  status: number;
  data?: ApiResponse<null>;
};

async function deleteNoContent(
  request: Promise<NoContentResponse>,
  fallback: string,
) {
  try {
    const response = await request;

    if (response.status === 204 || response.data?.status === "success") {
      return null;
    }

    const error = new Error(response.data?.message || fallback);
    throw Object.assign(error, { code: response.data?.code });
  } catch (error) {
    throw getApiError(error, fallback);
  }
}

export function getProductVariants(productId: number, signal?: AbortSignal) {
  return unwrap<ProductVariantDetail[]>(
    apiClient.get<ApiResponse<ProductVariantDetail[]>>(
      `/admin/products/${productId}/variants`,
      { signal },
    ),
    "Không thể tải danh sách biến thể sản phẩm.",
  );
}

export function createProductVariant(
  productId: number,
  payload: ProductVariantCreateRequest,
) {
  return unwrap<ProductVariantDetail>(
    apiClient.post<ApiResponse<ProductVariantDetail>>(
      `/admin/products/${productId}/variants`,
      payload,
    ),
    "Không thể tạo biến thể sản phẩm.",
  );
}

export function generateProductVariants(
  productId: number,
  payload: GenerateVariantsRequest,
) {
  return unwrap<ProductVariantDetail[]>(
    apiClient.post<ApiResponse<ProductVariantDetail[]>>(
      `/admin/products/${productId}/variants/generate`,
      payload,
    ),
    "Không thể tạo các biến thể sản phẩm.",
  );
}

export function updateProductVariant(
  variantId: number,
  payload: ProductVariantUpdateRequest,
) {
  return unwrap<ProductVariantDetail>(
    apiClient.put<ApiResponse<ProductVariantDetail>>(
      `/admin/product-variants/${variantId}`,
      payload,
    ),
    "Không thể cập nhật biến thể sản phẩm.",
  );
}

export function deleteProductVariant(variantId: number) {
  return deleteNoContent(
    apiClient.delete<ApiResponse<null> | undefined>(
      `/admin/product-variants/${variantId}`,
    ),
    "Không thể xóa biến thể sản phẩm.",
  );
}

export function updateProductVariantInventory(
  variantId: number,
  payload: UpdateInventoryRequest,
) {
  return unwrap<ProductVariantDetail>(
    apiClient.put<ApiResponse<ProductVariantDetail>>(
      `/admin/product-variants/${variantId}/inventory`,
      payload,
    ),
    "Không thể cập nhật tồn kho biến thể.",
  );
}

export function toggleProductVariantStatus(variantId: number) {
  return unwrap<ProductVariantDetail>(
    apiClient.put<ApiResponse<ProductVariantDetail>>(
      `/admin/product-variants/${variantId}/status`,
    ),
    "Không thể cập nhật trạng thái biến thể.",
  );
}

export function getProductVariantMedia(
  variantId: number,
  signal?: AbortSignal,
) {
  return unwrap<ProductVariantMedia[]>(
    apiClient.get<ApiResponse<ProductVariantMedia[]>>(
      `/admin/product-variants/${variantId}/media`,
      { signal },
    ),
    "Không thể tải media biến thể.",
  );
}

export function assignProductVariantMedia(
  variantId: number,
  payload: AssignProductVariantMediaRequest,
) {
  return unwrap<ProductVariantMedia[]>(
    apiClient.put<ApiResponse<ProductVariantMedia[]>>(
      `/admin/product-variants/${variantId}/media`,
      payload,
    ),
    "Không thể cập nhật media biến thể.",
  );
}

export function deleteProductVariantMedia(
  variantId: number,
  mediaId: number,
) {
  return deleteNoContent(
    apiClient.delete<ApiResponse<null> | undefined>(
      `/admin/product-variants/${variantId}/media/${mediaId}`,
    ),
    "Không thể gỡ media khỏi biến thể.",
  );
}

export const productVariantService = {
  getProductVariants,
  createProductVariant,
  generateProductVariants,
  updateProductVariant,
  deleteProductVariant,
  updateProductVariantInventory,
  toggleProductVariantStatus,
  getProductVariantMedia,
  assignProductVariantMedia,
  deleteProductVariantMedia,
};
