"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";

import type { ProductSortBy, SortDirection } from "@/lib/api/types";
import { PRODUCT_SORT_OPTIONS } from "@/lib/constants/product-list";
import { ProductSearchInput } from "./ProductSearchInput";

type ProductToolbarProps = {
  keyword: string;
  onSearch: (value: string) => void;
  searchResetKey: number;
  sortBy: ProductSortBy;
  direction: SortDirection;
  onSortChange: (sortBy: ProductSortBy, direction: SortDirection) => void;
  onOpenFilters: () => void;
  activeFilterCount: number;
};

export function ProductToolbar({
  keyword,
  onSearch,
  searchResetKey,
  sortBy,
  direction,
  onSortChange,
  onOpenFilters,
  activeFilterCount,
}: ProductToolbarProps) {
  const sortValue = `${sortBy}:${direction}`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <ProductSearchInput
        key={searchResetKey}
        keyword={keyword}
        onSearch={onSearch}
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenFilters}
          className="inline-flex h-11 items-center gap-2 rounded-control border border-border bg-surface px-3 font-display text-sm font-bold text-ink transition hover:border-primary lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Bộ lọc
          {activeFilterCount > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-extrabold text-ink">
              {activeFilterCount}
            </span>
          )}
        </button>

        <label className="relative">
          <span className="sr-only">Sắp xếp sản phẩm</span>
          <select
            value={sortValue}
            onChange={(event) => {
              const option = PRODUCT_SORT_OPTIONS.find(
                (item) =>
                  `${item.sortBy}:${item.direction}` === event.target.value,
              );

              if (option) {
                onSortChange(option.sortBy, option.direction);
              }
            }}
            className="h-11 appearance-none rounded-control border border-border bg-surface pl-3 pr-9 font-display text-sm font-bold text-ink outline-none transition focus:border-primary"
          >
            {PRODUCT_SORT_OPTIONS.map((option) => (
              <option
                key={`${option.sortBy}:${option.direction}`}
                value={`${option.sortBy}:${option.direction}`}
              >
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        </label>
      </div>
    </div>
  );
}
