"use client";

import { useState } from "react";

const navItems = [
  ["Trang chủ", "#top"],
  ["Sản phẩm", "#products"],
  ["Bộ sưu tập", "#collections"],
  ["Tra cứu đơn hàng", "#tracking"],
];

function Icon({ name }: { name: "search" | "user" | "bag" | "menu" | "close" }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 8a3 3 0 0 1 6 0" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  };

  return <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">{paths[name]}</svg>;
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-surface/95 shadow-[0_2px_15px_rgba(0,0,0,0.04)] backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        <a href="#top" className="group flex shrink-0 items-center gap-2.5" onClick={() => setIsOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-control bg-primary font-display text-xl font-extrabold shadow-sticker transition-transform group-hover:rotate-[-4deg]">VT</span>
          <span className="font-display text-xl font-extrabold tracking-[-0.04em]">VT <span className="rounded-md bg-primary px-1.5 py-0.5">Shop</span></span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map(([label, href]) => <a key={href} href={href} className="rounded-control px-3 py-2 font-display text-sm font-bold transition hover:bg-primary/20">{label}</a>)}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button aria-label="Tìm kiếm" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-primary/20"><Icon name="search" /></button>
          <a aria-label="Tài khoản" href="#account" className="hidden h-10 w-10 place-items-center rounded-full transition hover:bg-primary/20 sm:grid"><Icon name="user" /></a>
          <a aria-label="Giỏ hàng" href="#cart" className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-primary/20"><Icon name="bag" /><span className="absolute right-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-surface bg-primary font-display text-[10px] font-extrabold">3</span></a>
          <button aria-label={isOpen ? "Đóng menu" : "Mở menu"} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-primary/20 lg:hidden" onClick={() => setIsOpen((open) => !open)}><Icon name={isOpen ? "close" : "menu"} /></button>
        </div>
      </div>

      {isOpen && <nav className="border-t border-black/5 bg-surface px-4 py-3 lg:hidden">{navItems.map(([label, href]) => <a key={href} href={href} onClick={() => setIsOpen(false)} className="block rounded-control px-3 py-3 font-display text-sm font-bold hover:bg-primary/20">{label}</a>)}</nav>}
    </header>
  );
}
