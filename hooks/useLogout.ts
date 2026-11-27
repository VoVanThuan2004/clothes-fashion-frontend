"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clearAccessToken } from "@/lib/auth/token-storage";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    retry: false,
    onSettled: () => {
      clearAccessToken();
      useAuthStore.getState().clearUser();
      queryClient.removeQueries({ queryKey: ["auth", "profile"] });
    },
  });
}
