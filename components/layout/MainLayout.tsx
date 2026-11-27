"use client";

import { useState } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { LoginModal } from "../auth/LoginModal";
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

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Local auth state is cleared in onSettled even when the request fails.
    }
  };

  return (
    <>
      <Header setIsLoginOpen={setIsLoginOpen} onLogout={handleLogout} />
      {children}
      <Footer />

      <LoginModal
        open={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSubmit={handleLogin}
      />
    </>
  );
}
