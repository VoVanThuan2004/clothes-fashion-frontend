/* eslint-disable @next/next/no-img-element */
"use client";

import { Bell, Menu, Moon, Search, Sun } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/categories": "Danh mục",
  "/admin/brands": "Thương hiệu",
  "/admin/products": "Sản phẩm",
};

type AdminHeaderProps = {
  onMenuClick: () => void;
  fullName: string;
  avatar?: string;
};

export function AdminHeader({ onMenuClick, fullName, avatar }: AdminHeaderProps) {
  const pathname = usePathname();
  const [isDarkOption, setIsDarkOption] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    // The date is intentionally evaluated after hydration to avoid unstable prerender output.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(new Intl.DateTimeFormat("vi-VN", { dateStyle: "full" }).format(new Date()));
  }, []);

  const title = pathname.includes("/options")
    ? "Options sản phẩm"
    : pathname.includes("/variants")
      ? "Variants sản phẩm"
    : pathname.startsWith("/admin/products/")
      ? "Media sản phẩm"
    : pageTitles[pathname] || "Admin";
  const userInitials = fullName.split(" ").filter(Boolean).slice(-2).map((part) => part[0]).join("").toUpperCase() || "AD";

  return (
    <header className="flex shrink-0 items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-8 sm:pt-8">
      <div className="flex items-start gap-3"><button type="button" aria-label="Mở sidebar" onClick={onMenuClick} className="mt-1 grid h-10 w-10 place-items-center rounded-xl bg-admin-card text-admin-main shadow-sm hover:bg-admin-primary-soft lg:hidden"><Menu className="h-5 w-5" /></button><div><h1 className="font-display text-2xl font-semibold text-admin-main sm:text-[28px]">{title}</h1><p className="mt-1 text-sm text-admin-muted">{today || "Đang tải ngày..."}</p></div></div>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden h-11 w-60 items-center gap-2 rounded-full bg-admin-card px-4 shadow-sm md:flex"><Search aria-hidden="true" className="h-4 w-4 text-admin-muted" /><input aria-label="Tìm kiếm" placeholder="Tìm kiếm..." className="min-w-0 flex-1 bg-transparent text-sm text-admin-main outline-none placeholder:text-admin-muted" /></div>
        <div className="hidden items-center gap-1 rounded-full bg-admin-card p-1 shadow-sm sm:flex"><button type="button" aria-label="Chế độ sáng" onClick={() => setIsDarkOption(false)} className={`grid h-8 w-8 place-items-center rounded-full ${!isDarkOption ? "bg-admin-primary text-white" : "text-admin-muted hover:bg-admin-primary-soft"}`}><Sun className="h-4 w-4" /></button><button type="button" aria-label="Chế độ tối" onClick={() => setIsDarkOption(true)} className={`grid h-8 w-8 place-items-center rounded-full ${isDarkOption ? "bg-admin-primary text-white" : "text-admin-muted hover:bg-admin-primary-soft"}`}><Moon className="h-4 w-4" /></button></div>
        <button type="button" aria-label="Thông báo" className="grid h-11 w-11 place-items-center rounded-full bg-admin-card text-admin-main shadow-sm hover:bg-admin-primary-soft"><Bell className="h-5 w-5" /></button>
        <div className="hidden items-center gap-2 sm:flex"><div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-admin-primary font-display text-xs font-bold text-white">{avatar ? <img src={avatar} alt={fullName} className="h-full w-full object-cover" /> : userInitials}</div><span className="max-w-28 truncate text-sm font-medium text-admin-main">{fullName}</span></div>
      </div>
    </header>
  );
}
