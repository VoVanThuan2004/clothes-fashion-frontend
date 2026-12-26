import apiClient from "@/lib/api/client";
import type { ApiResponse } from "@/lib/api/types";
import { unwrap } from "@/lib/api/unwrap";
import type { WishListPage } from "@/types/wishlist.type";

export function getWishLists(
  page = 0,
  size = 10,
  signal?: AbortSignal,
) {
  return unwrap<WishListPage>(
    apiClient.get<ApiResponse<WishListPage>>("/wish-lists", {
      params: { page, size },
      signal,
    }),
    "Không thể tải danh sách yêu thích.",
  );
}

export function addToWishList(productId: number) {
  return unwrap<null>(
    apiClient.post<ApiResponse<null>>(`/wish-lists/${productId}`),
    "Không thể thêm sản phẩm vào danh sách yêu thích.",
  );
}

export function removeFromWishList(productId: number) {
  return unwrap<null>(
    apiClient.delete<ApiResponse<null>>(`/wish-lists/${productId}`),
    "Không thể xóa sản phẩm khỏi danh sách yêu thích.",
  );
}

export function clearWishList() {
  return unwrap<null>(
    apiClient.delete<ApiResponse<null>>("/wish-lists"),
    "Không thể xóa danh sách yêu thích.",
  );
}

export function checkWishList(productId: number, signal?: AbortSignal) {
  return unwrap<boolean>(
    apiClient.get<ApiResponse<boolean>>(`/wish-lists/check/${productId}`, {
      signal,
    }),
    "Không thể kiểm tra trạng thái yêu thích.",
  );
}

export const wishlistService = {
  getWishLists,
  addToWishList,
  removeFromWishList,
  clearWishList,
  checkWishList,
};
