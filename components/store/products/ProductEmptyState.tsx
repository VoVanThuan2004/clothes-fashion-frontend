"use client";

import { SearchX } from "lucide-react";

type ProductEmptyStateProps = {
  onClearFilters: () => void;
  hasFilters: boolean;
};

export function ProductEmptyState({
  onClearFilters,
  hasFilters,
}: ProductEmptyStateProps) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-muted text-primary-dark">
        <SearchX className="h-7 w-7" />
      </div>
      <h2 className="mt-4 font-display text-xl font-extrabold text-ink">
        Không tìm thấy sản phẩm phù hợp
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-text-muted">
        Thử thay đổi từ khóa hoặc bộ lọc để xem thêm sản phẩm khác.
      </p>
      {hasFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 rounded-control bg-primary px-5 py-2.5 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5"
        >
          Xóa bộ lọc
        </button>
      )}
    </div>
  );
}
