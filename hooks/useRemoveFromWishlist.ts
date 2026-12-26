"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wishlistService } from "@/services/wishlist.service";
import { wishlistKeys } from "./wishlist-query-keys";

export function useRemoveFromWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: number) =>
      wishlistService.removeFromWishList(productId),
    onSuccess: (_data, productId) => {
      void queryClient.invalidateQueries({
        queryKey: wishlistKeys.check(productId),
      });
      void queryClient.invalidateQueries({
        queryKey: wishlistKeys.lists(),
      });
    },
  });
}
