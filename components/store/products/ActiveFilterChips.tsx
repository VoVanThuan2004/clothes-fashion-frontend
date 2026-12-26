"use client";

import { X } from "lucide-react";

import { formatCurrency } from "@/lib/utils/format-currency";
import {
  hasActiveFilters,
  type ProductListState,
} from "@/lib/utils/product-list-query";

type ActiveFilterChipsProps = {
  state: ProductListState;
  categoryNames: Map<number, string>;
  brandNames: Map<number, string>;
  onRemoveCategory: (categoryId: number) => void;
  onRemoveBrand: (brandId: number) => void;
  onRemovePrice: () => void;
  onRemoveKeyword: () => void;
  onClearAll: () => void;
};

type ChipProps = {
  label: string;
  onRemove: () => void;
};

function Chip({ label, onRemove }: ChipProps) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">
      <span className="truncate">{label}</span>
      <button
        type="button"
        aria-label={`Gỡ ${label}`}
        onClick={onRemove}
        className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-text-muted transition hover:bg-primary/30 hover:text-ink"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function getPriceLabel(minPrice: number | null, maxPrice: number | null) {
  if (minPrice !== null && maxPrice !== null) {
    return `${formatCurrency(minPrice)} – ${formatCurrency(maxPrice)}`;
  }

  if (minPrice !== null) {
    return `Từ ${formatCurrency(minPrice)}`;
  }

  if (maxPrice !== null) {
    return `Đến ${formatCurrency(maxPrice)}`;
  }

  return "";
}

export function ActiveFilterChips({
  state,
  categoryNames,
  brandNames,
  onRemoveCategory,
  onRemoveBrand,
  onRemovePrice,
  onRemoveKeyword,
  onClearAll,
}: ActiveFilterChipsProps) {
  if (!hasActiveFilters(state)) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {state.keyword && (
        <Chip
          label={`Từ khóa: ${state.keyword}`}
          onRemove={onRemoveKeyword}
        />
      )}

      {state.categoryIds.map((categoryId) => (
        <Chip
          key={`category-${categoryId}`}
          label={
            categoryNames.get(categoryId) ?? `Danh mục #${categoryId}`
          }
          onRemove={() => onRemoveCategory(categoryId)}
        />
      ))}

      {state.brandIds.map((brandId) => (
        <Chip
          key={`brand-${brandId}`}
          label={brandNames.get(brandId) ?? `Thương hiệu #${brandId}`}
          onRemove={() => onRemoveBrand(brandId)}
        />
      ))}

      {(state.minPrice !== null || state.maxPrice !== null) && (
        <Chip
          label={getPriceLabel(state.minPrice, state.maxPrice)}
          onRemove={onRemovePrice}
        />
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="ml-1 text-xs font-bold text-primary-dark underline-offset-4 transition hover:underline"
      >
        Xóa tất cả
      </button>
    </div>
  );
}
