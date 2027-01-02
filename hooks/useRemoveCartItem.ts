"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/types";
import { cartService } from "@/services/cart.service";
import type { CartResponse } from "@/types/cart.type";
import { useAuthStore } from "@/stores/auth-store";
import { useCartTotalItemsStore } from "@/stores/cart-total-items-store";
import { cartKeys } from "./cart-query-keys";

export function useRemoveCartItem() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?.userId ?? null);

  return useMutation<CartResponse, ApiError, number>({
    scope: { id: "cart" },
    mutationFn: (cartItemId) => cartService.removeCartItem(cartItemId),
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
    onError: (error) => {
      if (error.code === 404) {
        void queryClient.invalidateQueries({ queryKey: cartKeys.all });
      }
    },
  });
}
