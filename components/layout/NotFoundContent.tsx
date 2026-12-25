import { SearchX } from "lucide-react";
import Link from "next/link";

type NotFoundContentProps = {
  title?: string;
  description?: string;
  primaryHref?: string;
  primaryLabel?: string;
};

export function NotFoundContent({
  title = "Trang bạn đang tìm không tồn tại",
  description = "Có thể đường dẫn đã thay đổi hoặc nội dung này không còn khả dụng. Hãy quay lại và tiếp tục khám phá VT Shop.",
  primaryHref = "/",
  primaryLabel = "Về trang chủ",
}: NotFoundContentProps) {
  return (
    <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-16 sm:px-6">
      <section className="w-full max-w-xl rounded-card border border-border bg-surface px-6 py-12 text-center shadow-card sm:px-12 sm:py-16">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/20 text-primary-dark">
          <SearchX aria-hidden="true" className="h-10 w-10" strokeWidth={1.7} />
        </div>

        <p className="mt-7 font-display text-6xl font-extrabold tracking-[-0.08em] text-ink sm:text-7xl">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-text-muted sm:text-base">
          {description}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={primaryHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 py-3 font-display text-sm font-bold text-ink transition hover:bg-primary/85"
          >
            {primaryLabel}
          </Link>
          {primaryHref !== "/products" && (
            <Link
              href="/products"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border px-5 py-3 font-display text-sm font-bold text-ink transition hover:bg-primary/15"
            >
              Xem sản phẩm
            </Link>
          )}
        </div>

      </section>
    </main>
  );
}
