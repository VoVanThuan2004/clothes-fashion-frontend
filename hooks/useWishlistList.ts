"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { wishlistService } from "@/services/wishlist.service";
import { wishlistKeys } from "./wishlist-query-keys";

export function useWishlistList(size = 10) {
  const isLoggedIn = useAuthStore(
    (state) => state.user?.isLoggedIn === true,
  );

  return useInfiniteQuery({
    queryKey: wishlistKeys.list(size),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      wishlistService.getWishLists(pageParam, size, signal),
    getNextPageParam: (lastPage) =>
      !lastPage || lastPage.last ? undefined : lastPage.number + 1,
    enabled: isLoggedIn,
    retry: false,
  });
}
