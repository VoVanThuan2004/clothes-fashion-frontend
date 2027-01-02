import apiClient from "@/lib/api/client";
import type { ApiError, ApiResponse } from "@/lib/api/types";
import { unwrap } from "@/lib/api/unwrap";
import type { CartRequest, CartResponse } from "@/types/cart.type";

async function unwrapCart(
  request: Promise<{ data: ApiResponse<CartResponse> }>,
  fallback: string,
) {
  const data = await unwrap<CartResponse>(request, fallback);

  if (data === null) {
    throw new Error(fallback);
  }

  return data;
}

export function getCart(signal?: AbortSignal) {
  return unwrapCart(
    apiClient.get<ApiResponse<CartResponse>>("/carts", { signal }),
    "Không thể tải giỏ hàng.",
  );
}

export function addToCart(request: CartRequest) {
  return unwrapCart(
    apiClient.post<ApiResponse<CartResponse>>("/carts", request),
    "Không thể thêm sản phẩm vào giỏ hàng.",
  );
}

export function updateCartQuantity(cartItemId: number, quantity: number) {
  return unwrapCart(
    apiClient.put<ApiResponse<CartResponse>>(
      `/carts/${cartItemId}/quantity`,
      null,
      { params: { quantity } },
    ),
    "Không thể cập nhật số lượng sản phẩm.",
  );
}

export function removeCartItem(cartItemId: number) {
  return unwrapCart(
    apiClient.delete<ApiResponse<CartResponse>>(`/carts/items/${cartItemId}`),
    "Không thể xóa sản phẩm khỏi giỏ hàng.",
  );
}

export async function getCartTotalItems(signal?: AbortSignal) {
  try {
    const data = await unwrap<number>(
      apiClient.get<ApiResponse<number>>("/carts/total-items", { signal }),
      "Không thể tải tổng số sản phẩm trong giỏ hàng.",
    );

    if (typeof data !== "number" || !Number.isFinite(data)) {
      throw new Error("Không thể tải tổng số sản phẩm trong giỏ hàng.");
    }

    return data;
  } catch (error) {
    if ((error as ApiError)?.code === 404) {
      return 0;
    }

    throw error;
  }
}

export const cartService = {
  getCart,
  addToCart,
  updateCartQuantity,
  removeCartItem,
  getCartTotalItems,
};
