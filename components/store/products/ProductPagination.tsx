"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils/cn";

type ProductPaginationProps = {
  page: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  onPageChange: (page: number) => void;
};

function getPageItems(current: number, total: number) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([
    1,
    total,
    current - 1,
    current,
    current + 1,
  ]);
  const sortedPages = [...pages]
    .filter((item) => item >= 1 && item <= total)
    .sort((left, right) => left - right);
  const items: Array<number | "ellipsis"> = [];
  let previousPage = 0;

  sortedPages.forEach((item) => {
    if (previousPage && item - previousPage > 1) {
      items.push("ellipsis");
    }

    items.push(item);
    previousPage = item;
  });

  return items;
}

export function ProductPagination({
  page,
  totalPages,
  first,
  last,
  onPageChange,
}: ProductPaginationProps) {
  if (totalPages <= 1) return null;

  const currentPage = page + 1;
  const pageItems = getPageItems(currentPage, totalPages);

  return (
    <nav
      aria-label="Phân trang sản phẩm"
      className="mt-8 flex flex-col items-center gap-3"
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Trang trước"
          disabled={first}
          onClick={() => onPageChange(page - 1)}
          className="grid h-9 w-9 place-items-center rounded-control border border-border bg-surface text-ink transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pageItems.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-sm font-semibold text-text-muted"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === currentPage ? "page" : undefined}
              onClick={() => onPageChange(item - 1)}
              className={cn(
                "grid h-9 min-w-9 place-items-center rounded-control px-2 font-display text-sm font-bold transition",
                item === currentPage
                  ? "bg-primary text-ink shadow-sticker"
                  : "border border-border bg-surface text-ink hover:border-primary",
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          aria-label="Trang sau"
          disabled={last}
          onClick={() => onPageChange(page + 1)}
          className="grid h-9 w-9 place-items-center rounded-control border border-border bg-surface text-ink transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <p className="text-xs font-semibold text-text-muted">
        Trang {currentPage} / {totalPages}
      </p>
    </nav>
  );
}
