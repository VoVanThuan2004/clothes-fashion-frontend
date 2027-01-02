"use client";

import Link from "next/link";

import { useCart } from "@/hooks/useCart";
import { useAuthStore } from "@/stores/auth-store";
import { useOpenLogin } from "@/components/auth/LoginModalContext";
import { CartEmptyState } from "./CartEmptyState";
import { CartErrorState } from "./CartErrorState";
import { CartItemRow } from "./CartItemRow";
import { CartLoginState } from "./CartLoginState";
import { CartSkeleton } from "./CartSkeleton";
import { CartSummary } from "./CartSummary";

export function CartPage() {
  const isLoggedIn = useAuthStore((state) => state.user?.isLoggedIn === true);
  const openLogin = useOpenLogin();
  const cartQuery = useCart();
  const cart = cartQuery.data;

  if (!isLoggedIn) {
    return <CartLoginState onLogin={openLogin} />;
  }

  if (!cart) {
    if (cartQuery.isError) {
      const message =
        cartQuery.error instanceof Error
          ? cartQuery.error.message
          : "Vui lòng thử lại sau.";

      return (
        <CartErrorState
          message={message}
          onRetry={() => void cartQuery.refetch()}
        />
      );
    }

    return <CartSkeleton />;
  }

  if (cart.items.length === 0) {
    return <CartEmptyState />;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs font-semibold text-text-muted">
          <li>
            <Link href="/" className="transition hover:text-ink">
              Trang chủ
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            Giỏ hàng
          </li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
            GIỎ HÀNG
          </h1>
          <p className="mt-2 text-sm font-semibold text-text-muted">
            {cart.totalQuantity} sản phẩm
          </p>
        </div>
        <Link
          href="/products"
          className="inline-flex w-fit items-center gap-2 rounded-control border border-black/15 px-4 py-2.5 font-display text-sm font-bold text-ink transition hover:border-black hover:bg-primary/20"
        >
          Tiếp tục mua sắm
        </Link>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section aria-labelledby="cart-items-heading" className="min-w-0">
          <h2 id="cart-items-heading" className="sr-only">
            Sản phẩm trong giỏ hàng
          </h2>
          <div className="overflow-hidden rounded-card border border-black/[.06] bg-surface shadow-card">
            <div className="divide-y divide-black/5">
              {cart.items.map((item) => (
                <CartItemRow key={item.cartItemId} item={item} />
              ))}
            </div>
          </div>
        </section>

        <CartSummary cart={cart} />
      </div>
    </main>
  );
}