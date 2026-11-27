"use client";

import axios from "axios";
import { useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { clearAccessToken, getAccessToken } from "@/lib/auth/token-storage";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";

export function useFetchUserProfile() {
  const clearUser = useAuthStore((state) => state.clearUser);
  const isClientReady = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );

  useEffect(() => {
    localStorage.removeItem("vt-shop-auth");
  }, []);

  const query = useQuery({
    queryKey: ["auth", "profile"],
    queryFn: authService.fetchUserProfile,
    enabled: isClientReady && Boolean(getAccessToken()),
    retry: false,
  });

  useEffect(() => {
    if (query.data) {
      useAuthStore.getState().setUser({
        ...query.data,
        isLoggedIn: true,
      });
    }
  }, [query.data]);

  useEffect(() => {
    if (axios.isAxiosError(query.error) && query.error.response?.status === 401) {
      clearAccessToken();
      clearUser();
    }
  }, [clearUser, query.error]);

  return query;
}
