import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export function CartEmptyState() {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-10">
      <section className="w-full rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center shadow-card sm:px-12">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-surface-muted text-primary-dark">
          <ShoppingBag className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Giỏ hàng của bạn đang trống
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-muted">
          Bạn chưa thêm sản phẩm nào vào giỏ hàng. Hãy khám phá các sản phẩm mới
          để bắt đầu nhé.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center justify-center rounded-control bg-primary px-5 py-3 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5"
        >
          Khám phá sản phẩm
        </Link>
      </section>
    </main>
  );
}