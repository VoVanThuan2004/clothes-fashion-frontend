"use client";

import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth.service";
import { setAccessToken } from "@/lib/auth/token-storage";
import type { LoginRequest, LoginResponse } from "@/lib/api/types";
import { useAuthStore } from "@/stores/auth-store";

function toAuthUser(response: LoginResponse) {
  return {
    userId: response.userId,
    fullName: response.fullName,
    avatar: response.avatar,
    roles: response.roles,
    isLoggedIn: true,
  };
}

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginRequest) => authService.login(payload),
    retry: false,
    onSuccess: (response) => {
      setAccessToken(response.accessToken);
      useAuthStore.getState().setUser(toAuthUser(response));
    },
  });
}
