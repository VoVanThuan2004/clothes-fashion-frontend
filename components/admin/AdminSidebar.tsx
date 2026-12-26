"use client";

import Link from "next/link";
import { Loader2, LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { adminNavigation } from "./admin-navigation";

type AdminSidebarProps = {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  fullName: string;
  avatar?: string;
  onLogout: () => Promise<void>;
  isLoggingOut: boolean;
};

function initials(fullName: string) {
  return (
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AD"
  );
}

export function AdminSidebar({
  open,
  onClose,
  collapsed,
  onToggleCollapsed,
  fullName,
  avatar,
  onLogout,
  isLoggingOut
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  return (
    <aside
      id="admin-sidebar"
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[232px] shrink-0 flex-col bg-admin-sidebar px-5 py-6 shadow-xl transition-[width,padding,transform] duration-200 ease-out motion-reduce:transition-none lg:static lg:z-auto lg:translate-x-0 lg:shadow-none",
        collapsed ? "lg:w-20 lg:px-3" : "lg:w-[232px] lg:px-5",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="mb-8 flex items-center justify-between lg:hidden">
        <span className="font-display text-lg font-bold text-admin-main">
          VT Admin
        </span>
        <button
          type="button"
          aria-label="Đóng sidebar"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-xl hover:bg-admin-primary-soft"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div
        className={cn(
          "flex items-center gap-3",
          collapsed && "lg:flex-col lg:gap-2",
        )}
      >
        <div className="grid h-[52px] w-[52px] shrink-0 place-items-center overflow-hidden rounded-full bg-admin-primary font-display text-sm font-bold text-white">
          {avatar ? (
            // Avatar URL comes from the backend and can use a runtime hostname.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt={fullName}
              className="h-full w-full object-cover"
            />
          ) : (
            initials(fullName)
          )}
        </div>
        <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
          <p className="truncate font-display text-base font-semibold text-admin-main">
            {fullName || "Admin"}
          </p>
          <p className="text-[13px] text-admin-muted">Admin</p>
        </div>
        <button
          type="button"
          aria-label={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
          aria-controls="admin-sidebar"
          aria-expanded={!collapsed}
          title={collapsed ? "Mở rộng sidebar" : "Thu gọn sidebar"}
          onClick={onToggleCollapsed}
          className="hidden h-8 w-8 shrink-0 place-items-center rounded-lg text-admin-muted transition-colors hover:bg-admin-primary-soft hover:text-admin-main focus-visible:ring-2 focus-visible:ring-admin-primary lg:grid"
        >
          {collapsed ? (
            <PanelLeftOpen
              aria-hidden="true"
              className="h-4 w-4"
              strokeWidth={1.75}
            />
          ) : (
            <PanelLeftClose
              aria-hidden="true"
              className="h-4 w-4"
              strokeWidth={1.75}
            />
          )}
        </button>
      </div>

      <nav aria-label="Admin navigation" className="mt-8 flex flex-col gap-2">
        {adminNavigation.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            aria-current={isActive(href) ? "page" : undefined}
            aria-label={label}
            title={collapsed ? label : undefined}
            className={cn(
              "flex h-11 items-center gap-3 rounded-xl px-4 text-[15px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-admin-primary",
              collapsed && "lg:justify-center lg:px-0",
              isActive(href)
                ? "bg-admin-primary text-white"
                : "text-admin-main hover:bg-admin-primary-soft",
            )}
          >
            <Icon
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
              strokeWidth={1.75}
            />
            <span className={cn(collapsed && "lg:hidden")}>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto border-t border-admin-border pt-4">
        <button
          type="button"
          onClick={() => void onLogout()}
          disabled={isLoggingOut}
          aria-busy={isLoggingOut}
          aria-label="Đăng xuất"
          title={collapsed ? "Đăng xuất" : undefined}
          className={cn(
            "flex h-11 w-full items-center gap-3 rounded-xl px-4 text-[15px] font-medium text-admin-main transition-colors hover:bg-red-50 hover:text-admin-danger focus-visible:ring-2 focus-visible:ring-admin-primary",
            "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent disabled:hover:text-admin-main",
            collapsed && "lg:justify-center lg:px-0",
          )}
        >
          {isLoggingOut ? (
            <Loader2
              aria-hidden="true"
              className="h-5 w-5 shrink-0 animate-spin"
              strokeWidth={1.75}
            />
          ) : (
            <LogOut
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
              strokeWidth={1.75}
            />
          )}
          <span className={cn(collapsed && "lg:hidden")}>
            {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
          </span>
        </button>
      </div>
    </aside>
  );
}
