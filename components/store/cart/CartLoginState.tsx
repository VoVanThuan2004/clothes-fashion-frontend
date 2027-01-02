import Link from "next/link";
import { UserPlus } from "lucide-react";

type CartLoginStateProps = {
  onLogin: () => void;
};

export function CartLoginState({ onLogin }: CartLoginStateProps) {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-10">
      <section className="w-full rounded-card border border-border bg-surface px-6 py-12 text-center shadow-card sm:px-12">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary/20 text-primary-dark">
          <UserPlus className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Đăng nhập để xem giỏ hàng
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-muted">
          Vui lòng đăng nhập để xem các sản phẩm đang được lưu và tiếp tục mua
          sắm.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onLogin}
            className="inline-flex w-full items-center justify-center rounded-control bg-primary px-5 py-3 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5 sm:w-auto"
          >
            Đăng nhập
          </button>
          <Link
            href="/products"
            className="inline-flex w-full items-center justify-center rounded-control border border-border px-5 py-3 font-display text-sm font-bold text-ink transition hover:bg-primary/15 sm:w-auto"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      </section>
    </main>
  );
}