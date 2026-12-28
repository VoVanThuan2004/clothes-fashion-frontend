import apiClient from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import { getApiError, unwrap } from "@/lib/api/unwrap";
import type {
  ProductOption,
  ProductOptionRequest,
  ProductOptionUpdateRequest,
  ProductOptionValue,
  ProductOptionValueRequest,
} from "@/types/product-option.type";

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

export function getProductOptions(productId: number, signal?: AbortSignal) {
  return unwrap<ProductOption[]>(
    apiClient.get<ApiResponse<ProductOption[]>>(
      `/admin/products/${productId}/options`,
      { signal },
    ),
    "Không thể tải option sản phẩm.",
  );
}

export function createProductOption(
  productId: number,
  payload: ProductOptionRequest,
) {
  return unwrap<ProductOption>(
    apiClient.post<ApiResponse<ProductOption>>(
      `/admin/products/${productId}/options`,
      payload,
    ),
    "Không thể tạo option sản phẩm.",
  );
}

export function updateProductOption(
  productId: number,
  optionId: number,
  payload: ProductOptionUpdateRequest,
) {
  return unwrap<ProductOption>(
    apiClient.put<ApiResponse<ProductOption>>(
      `/admin/products/${productId}/options/${optionId}`,
      payload,
    ),
    "Không thể cập nhật option sản phẩm.",
  );
}

export function deleteProductOption(productId: number, optionId: number) {
  return deleteNoContent(
    apiClient.delete<ApiResponse<null> | undefined>(
      `/admin/products/${productId}/options/${optionId}`,
    ),
    "Không thể xóa option sản phẩm.",
  );
}

export function createProductOptionValue(
  productId: number,
  optionId: number,
  payload: ProductOptionValueRequest,
) {
  return unwrap<ProductOptionValue>(
    apiClient.post<ApiResponse<ProductOptionValue>>(
      `/admin/products/${productId}/options/${optionId}/values`,
      payload,
    ),
    "Không thể tạo giá trị option.",
  );
}

export function updateProductOptionValue(
  productId: number,
  optionId: number,
  valueId: number,
  payload: ProductOptionValueRequest,
) {
  return unwrap<ProductOptionValue>(
    apiClient.put<ApiResponse<ProductOptionValue>>(
      `/admin/products/${productId}/options/${optionId}/values/${valueId}`,
      payload,
    ),
    "Không thể cập nhật giá trị option.",
  );
}

export function deleteProductOptionValue(
  productId: number,
  optionId: number,
  valueId: number,
) {
  return deleteNoContent(
    apiClient.delete<ApiResponse<null> | undefined>(
      `/admin/products/${productId}/options/${optionId}/values/${valueId}`,
    ),
    "Không thể xóa giá trị option.",
  );
}

export const productOptionService = {
  getProductOptions,
  createProductOption,
  updateProductOption,
  deleteProductOption,
  createProductOptionValue,
  updateProductOptionValue,
  deleteProductOptionValue,
};
