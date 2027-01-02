"use client";

import { useQuery } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/types";
import { cartService } from "@/services/cart.service";
import type { CartResponse } from "@/types/cart.type";
import { useAuthStore } from "@/stores/auth-store";
import { cartKeys } from "./cart-query-keys";

export function useCart() {
  const userId = useAuthStore((state) => state.user?.userId ?? null);
  const isLoggedIn = useAuthStore((state) => state.user?.isLoggedIn === true);

  return useQuery<CartResponse, ApiError>({
    queryKey: cartKeys.detail(userId ?? 0),
    queryFn: ({ signal }) => cartService.getCart(signal),
    enabled: isLoggedIn && userId !== null,
    staleTime: 30_000,
    retry: (failureCount, error) =>
      error.code !== 401 && error.code !== 404 && failureCount < 1,
  });
}
