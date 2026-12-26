"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/useLogout";
import { useAuthStore } from "@/stores/auth-store";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";

export function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Local auth state is cleared in useLogout.onSettled.
    } finally {
      setIsSidebarOpen(false);
      router.replace("/");
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-admin-outer">
      <AdminSidebar
        open={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        collapsed={isSidebarCollapsed}
        onToggleCollapsed={() => setIsSidebarCollapsed((value) => !value)}
        fullName={user?.fullName || "Admin"}
        avatar={user?.avatar}
        onLogout={handleLogout}
        isLoggingOut={logoutMutation.isPending}
      />
      <div className="relative flex min-w-0 flex-1 flex-col bg-admin-page">
        <AdminHeader
          onMenuClick={() => setIsSidebarOpen(true)}
          fullName={user?.fullName || "Admin"}
          avatar={user?.avatar}
        />
        <main className="flex-1 overflow-y-auto px-5 pb-8 sm:px-8">
          {children}
        </main>
      </div>
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Đóng sidebar"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-admin-main/30 lg:hidden"
        />
      )}
    </div>
  );
}
