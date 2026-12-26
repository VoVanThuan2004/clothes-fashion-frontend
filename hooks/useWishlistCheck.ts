"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { wishlistService } from "@/services/wishlist.service";
import { wishlistKeys } from "./wishlist-query-keys";

export function useWishlistCheck(productId: number, enabled = true) {
  const isLoggedIn = useAuthStore(
    (state) => state.user?.isLoggedIn === true,
  );
  const validProductId = Number.isInteger(productId) && productId > 0;

  return useQuery({
    queryKey: wishlistKeys.check(productId),
    queryFn: ({ signal }) => wishlistService.checkWishList(productId, signal),
    enabled: isLoggedIn && enabled && validProductId,
    retry: false,
  });
}
