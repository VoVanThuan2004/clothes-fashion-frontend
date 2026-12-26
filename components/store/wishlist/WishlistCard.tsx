"use client";

import { ImageOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { WishListItem } from "@/types/wishlist.type";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDateTime } from "@/lib/utils/format-date";

type WishlistCardProps = {
  item: WishListItem;
};

export function WishlistCard({ item }: WishlistCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(item.productImage) && !imageFailed;

  return (
    <article className="group overflow-hidden rounded-card border border-black/[.06] bg-surface shadow-card transition hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={`/products/${item.productId}`}
        className="block aspect-[4/5] overflow-hidden bg-surface-muted"
        aria-label={`Xem sản phẩm ${item.productName}`}
      >
        {hasImage ? (
          // Wishlist API returns a runtime CDN URL for the cover image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.productImage ?? undefined}
            alt={item.productName}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-text-muted">
            <ImageOff className="h-8 w-8" strokeWidth={1.4} />
            <span className="text-xs">Chưa có hình ảnh</span>
          </div>
        )}
      </Link>

      <div className="p-3 sm:p-4">
        <Link
          href={`/products/${item.productId}`}
          className="line-clamp-2 font-display font-semibold text-ink transition hover:text-primary-dark"
        >
          {item.productName}
        </Link>
        <p className="mt-2 font-display text-lg font-bold text-ink">
          {formatCurrency(item.productPrice)}
        </p>
        <p className="mt-2 text-xs text-text-muted">
          Đã thêm: {item.addedAt ? formatDateTime(item.addedAt) : "—"}
        </p>
      </div>
    </article>
  );
}
