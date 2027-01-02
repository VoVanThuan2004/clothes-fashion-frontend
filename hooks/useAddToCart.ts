"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/types";
import { cartService } from "@/services/cart.service";
import type { CartRequest, CartResponse } from "@/types/cart.type";
import { useAuthStore } from "@/stores/auth-store";
import { useCartTotalItemsStore } from "@/stores/cart-total-items-store";
import { cartKeys } from "./cart-query-keys";

export function useAddToCart() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId ?? null);

  return useMutation<CartResponse, ApiError, CartRequest>({
    scope: { id: "cart" },
    mutationFn: (request) => {
      if (userId === null) {
        throw new Error("Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.");
      }

      return cartService.addToCart(request);
    },
    onSuccess: (data) => {
      if (userId !== null) {
        queryClient.setQueryData(cartKeys.detail(userId), data);
        void queryClient.invalidateQueries({
          queryKey: cartKeys.totalItems(userId),
        });
        if (useAuthStore.getState().user?.userId === userId) {
          useCartTotalItemsStore
            .getState()
            .setCartTotalItems(userId, data.items.length);
        }
      }
    },
  });
}
