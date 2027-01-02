"use client";

import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useCartTotalItems } from "@/hooks/useCartTotalItems";

const navItems = [
  ["Trang chủ", "/"],
  ["Sản phẩm", "/products"],
  ["Bộ sưu tập", "#collections"],
  ["Tra cứu đơn hàng", "#tracking"],
];

function Icon({
  name,
}: {
  name: "user" | "bag" | "menu" | "close";
}) {
  const paths = {
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    bag: (
      <>
        <path d="M5 8h14l-1 13H6L5 8Z" />
        <path d="M9 8a3 3 0 0 1 6 0" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {paths[name]}
    </svg>
  );
}

type HeaderProps = {
  setIsLoginOpen: Dispatch<SetStateAction<boolean>>;
  onLogout: () => Promise<void>;
};

export function Header({ setIsLoginOpen, onLogout }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const isLoggedIn = user?.isLoggedIn === true;
  const cartCount = useCartTotalItems();

  useEffect(() => {
    if (!isUserMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsUserMenuOpen(false);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest("[data-user-menu]")) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isUserMenuOpen]);

  const handleLogout = async () => {
    await onLogout();
    setIsUserMenuOpen(false);
  };

  const initials = user?.fullName
    ?.split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "VT";

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-surface/95 shadow-[0_2px_15px_rgba(0,0,0,0.04)] backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5"
          onClick={() => setIsOpen(false)}
        >
          <span className="font-display text-xl font-extrabold tracking-[-0.04em]">
            VT <span className="rounded-md bg-primary px-1.5 py-0.5">Shop</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="rounded-control px-3 py-2 font-display text-sm font-bold transition hover:bg-primary/20"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {isLoggedIn && user ? (
            <div data-user-menu className="relative" onMouseEnter={() => setIsUserMenuOpen(true)} onMouseLeave={() => setIsUserMenuOpen(false)}>
              <button
                type="button"
                aria-label={`Mở menu tài khoản của ${user.fullName}`}
                aria-haspopup="menu"
                aria-expanded={isUserMenuOpen}
                onClick={() => setIsUserMenuOpen((open) => !open)}
                className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-primary bg-primary font-display text-xs font-extrabold transition hover:scale-105"
              >
                {user.avatar ? (
                  // Avatar URL comes from the backend and can use a runtime hostname.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatar} alt={user.fullName} className="h-full w-full object-cover" />
                ) : initials}
              </button>
              {isUserMenuOpen && (
                <div role="menu" className="absolute right-0 top-12 w-56 rounded-control border border-black/10 bg-surface p-2 shadow-[0_16px_36px_rgba(17,17,17,0.12)]">
                  <div className="border-b border-black/10 px-3 py-2"><p className="truncate font-display text-sm font-bold">{user.fullName}</p><p className="text-xs text-text-muted">Tài khoản VT Shop</p></div>
                  <a role="menuitem" href="#profile" onClick={() => setIsUserMenuOpen(false)} className="mt-1 block rounded-control px-3 py-2.5 text-sm transition hover:bg-primary/20">Xem hồ sơ</a>
                  <a role="menuitem" href="#orders" onClick={() => setIsUserMenuOpen(false)} className="block rounded-control px-3 py-2.5 text-sm transition hover:bg-primary/20">Xem lịch sử đơn hàng</a>
                  <a role="menuitem" href="/wish-lists" onClick={() => setIsUserMenuOpen(false)} className="block rounded-control px-3 py-2.5 text-sm transition hover:bg-primary/20">Xem danh sách yêu thích</a>
                  <button role="menuitem" type="button" onClick={handleLogout} className="w-full rounded-control px-3 py-2.5 text-left text-sm text-red-700 transition hover:bg-red-50">Đăng xuất</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center whitespace-nowrap font-display text-xs font-bold sm:text-sm">
              <button type="button" onClick={() => { setIsOpen(false); setIsLoginOpen(true); }} className="rounded-control px-2 py-2 transition hover:bg-primary/20">Đăng nhập</button>
              <span className="text-black/30">|</span>
              <a href="#register" className="rounded-control px-2 py-2 transition hover:bg-primary/20">Đăng ký</a>
            </div>
          )}
          <a
            aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}
            href="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-primary/20"
          >
            <Icon name="bag" />
            {cartCount > 0 && (
              <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full border-2 border-surface bg-primary px-1 font-display text-[10px] font-extrabold">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </a>
          <button
            aria-label={isOpen ? "Đóng menu" : "Mở menu"}
            className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-primary/20 lg:hidden"
            onClick={() => setIsOpen((open) => !open)}
          >
            <Icon name={isOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {isOpen && (
        <nav className="border-t border-black/5 bg-surface px-4 py-3 lg:hidden">
          {navItems.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setIsOpen(false)}
              className="block rounded-control px-3 py-3 font-display text-sm font-bold hover:bg-primary/20"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
