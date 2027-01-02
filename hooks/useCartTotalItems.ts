"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/types";
import { cartService } from "@/services/cart.service";
import { useAuthStore } from "@/stores/auth-store";
import { useCartTotalItemsStore } from "@/stores/cart-total-items-store";
import { cartKeys } from "./cart-query-keys";

export function useCartTotalItems() {
  const userId = useAuthStore((state) => state.user?.userId ?? null);
  const isLoggedIn = useAuthStore((state) => state.user?.isLoggedIn === true);
  const storeUserId = useCartTotalItemsStore((state) => state.userId);
  const totalItems = useCartTotalItemsStore((state) => state.totalItems);
  const setCartTotalItems = useCartTotalItemsStore(
    (state) => state.setCartTotalItems,
  );
  const resetCartTotalItems = useCartTotalItemsStore(
    (state) => state.resetCartTotalItems,
  );

  useEffect(() => {
    if (!isLoggedIn || userId === null) {
      resetCartTotalItems();
    }
  }, [isLoggedIn, userId, resetCartTotalItems]);

  useQuery<number, ApiError>({
    queryKey: cartKeys.totalItems(userId ?? 0),
    queryFn: async ({ signal }) => {
      const total = await cartService.getCartTotalItems(signal);

      if (useAuthStore.getState().user?.userId === userId) {
        setCartTotalItems(userId, total);
      }

      return total;
    },
    enabled: isLoggedIn && userId !== null,
    staleTime: 30_000,
    retry: (failureCount, error) =>
      error.code !== 401 && error.code !== 404 && failureCount < 1,
  });

  if (!isLoggedIn || userId === null) return 0;
  return storeUserId === userId ? totalItems : 0;
}