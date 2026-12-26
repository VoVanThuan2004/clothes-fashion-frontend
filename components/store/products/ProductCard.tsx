"use client";

import { useState } from "react";
import type { ProductListItem } from "@/lib/api/types";
import { formatCurrency } from "@/lib/utils/format-currency";
import { Image } from "antd";
import { useRouter } from "next/navigation";

type ProductCardProps = {
  product: ProductListItem;
};

export function ProductCard({ product }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const router = useRouter();

  return (
    <div className="group rounded-card border border-black/[.06] bg-surface p-3 shadow-card transition hover:-translate-y-1 hover:shadow-lg">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface-muted cursor-pointer"
        onClick={() => router.push(`/products/${product.productId}`)}
      >
        <Image
          src={product.imagePath ?? undefined}
          alt={product.name}
          width="100%"
          height="100%"
          preview={false} // tắt preview trong thẻ sản phẩm
          style={{ objectFit: "cover" }}
          rootClassName="!block h-full w-full" // để Image lấp đầy khung
          fallback="/images/placeholder.png" // ảnh dự phòng khi lỗi
        />
      </div>
      <div className="pt-3">
        {/* <span className="font-display text-[11px] font-bold uppercase tracking-wider text-primary-dark">
          {product.category}
        </span> */}
        <h3
          className="mt-1 truncate font-display font-semibold cursor-pointer"
          onClick={() => router.push(`/products/${product.productId}`)}
        >
          {product.name}
        </h3>
        <div className="mt-3 flex items-center justify-between">
          <strong className="font-display text-lg">
            {formatCurrency(product.price)}
          </strong>
          <button
            aria-label={`Thêm ${product.name} vào giỏ`}
            className="grid h-9 w-9 place-items-center rounded-control bg-primary text-lg font-bold transition hover:scale-105 hover:shadow-sticker"
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
