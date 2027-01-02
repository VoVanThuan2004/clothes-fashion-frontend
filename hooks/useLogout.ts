"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clearAccessToken } from "@/lib/auth/token-storage";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";
import { useCartTotalItemsStore } from "@/stores/cart-total-items-store";
import { cartKeys } from "./cart-query-keys";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    retry: false,
    onSettled: () => {
      clearAccessToken();
      useAuthStore.getState().clearUser();
      useCartTotalItemsStore.getState().resetCartTotalItems();
      queryClient.removeQueries({ queryKey: ["auth", "profile"] });
      queryClient.removeQueries({ queryKey: cartKeys.all });
    },
  });
}
