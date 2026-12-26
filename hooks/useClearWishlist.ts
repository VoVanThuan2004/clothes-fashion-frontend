"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { wishlistService } from "@/services/wishlist.service";
import { wishlistKeys } from "./wishlist-query-keys";

export function useClearWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: wishlistService.clearWishList,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
    },
  });
}
