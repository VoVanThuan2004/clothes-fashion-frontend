import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type TablePaginationProps = {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
};

type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPages(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);

  if (start > 2) pages.push("ellipsis-start");
  for (let item = start; item <= end; item += 1) pages.push(item);
  if (end < pageCount - 1) pages.push("ellipsis-end");
  pages.push(pageCount);

  return pages;
}

export function TablePagination({ page, pageCount, onChange }: TablePaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 border-t border-admin-border pt-5">
      <button
        type="button"
        aria-label="Trang trước"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="grid h-9 w-9 place-items-center rounded-xl text-admin-muted hover:bg-admin-primary-soft disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {getPages(page, pageCount).map((item) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-xl text-sm font-medium",
              item === page
                ? "bg-admin-primary text-white"
                : "text-admin-main hover:bg-admin-primary-soft",
            )}
          >
            {item}
          </button>
        ) : (
          <span
            key={item}
            className="grid h-9 w-9 place-items-center text-sm text-admin-muted"
          >
            …
          </span>
        ),
      )}
      <button
        type="button"
        aria-label="Trang sau"
        disabled={page === pageCount}
        onClick={() => onChange(page + 1)}
        className="grid h-9 w-9 place-items-center rounded-xl text-admin-muted hover:bg-admin-primary-soft disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
