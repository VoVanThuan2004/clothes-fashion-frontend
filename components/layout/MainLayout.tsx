"use client";

import { useCallback, useState } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { LoginModal } from "../auth/LoginModal";
import { LoginModalProvider } from "../auth/LoginModalContext";
import { useLogin } from "@/hooks/useLogin";
import { useFetchUserProfile } from "@/hooks/useFetchUserProfile";
import { useLogout } from "@/hooks/useLogout";
import type { LoginFormValues } from "../auth/LoginModal";

export default function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const loginMutation = useLogin();
  const logoutMutation = useLogout();
  useFetchUserProfile();

  const handleLogin = async (values: LoginFormValues) => {
    await loginMutation.mutateAsync(values);
    setIsLoginOpen(false);
  };

  const openLogin = useCallback(() => setIsLoginOpen(true), []);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Local auth state is cleared in onSettled even when the request fails.
    }
  };

  return (
    <LoginModalProvider onOpen={openLogin}>
      <Header setIsLoginOpen={setIsLoginOpen} onLogout={handleLogout} />
      {children}
      <Footer />

      <LoginModal
        open={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSubmit={handleLogin}
      />
    </LoginModalProvider>
  );
}
