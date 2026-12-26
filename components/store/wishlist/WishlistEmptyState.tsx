import Link from "next/link";
import { Heart } from "lucide-react";

export function WishlistEmptyState() {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-muted text-primary-dark">
        <Heart className="h-7 w-7" />
      </div>
      <h2 className="mt-4 font-display text-xl font-extrabold text-ink">
        Bạn chưa có sản phẩm yêu thích
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-text-muted">
        Lưu những sản phẩm bạn yêu thích để tìm lại nhanh hơn.
      </p>
      <Link
        href="/products"
        className="mt-5 rounded-control bg-primary px-5 py-2.5 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5"
      >
        Khám phá sản phẩm
      </Link>
    </div>
  );
}
