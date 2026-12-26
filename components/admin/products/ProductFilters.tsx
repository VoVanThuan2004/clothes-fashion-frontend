"use client";

import { LoaderCircle, RotateCcw, Search, X } from "lucide-react";
import type { Brand } from "@/lib/api/types";
import type { CategoryOption } from "@/lib/utils/category-options";

export type ProductStatusFilter = "all" | "active" | "inactive";

type ProductFiltersProps = {
  keyword: string;
  onKeywordChange: (value: string) => void;
  categories: CategoryOption[];
  categoryId: number | null;
  onCategoryChange: (value: number | null) => void;
  brands: Brand[];
  brandId: number | null;
  onBrandChange: (value: number | null) => void;
  status: ProductStatusFilter;
  onStatusChange: (value: ProductStatusFilter) => void;
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  priceError?: string;
  pageSize: number;
  onPageSizeChange: (value: number) => void;
  optionsLoading?: boolean;
  optionsError?: boolean;
  onRetryOptions?: () => void;
  onReset: () => void;
  total: number;
  isFetching?: boolean;
  hasActiveFilters: boolean;
};

const fieldClass =
  "h-11 w-full rounded-xl border border-admin-border bg-white px-3 text-sm text-admin-main outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30 disabled:cursor-not-allowed disabled:opacity-60";
const labelClass = "mb-1.5 block text-xs font-medium text-admin-muted";

export function ProductFilters({
  keyword,
  onKeywordChange,
  categories,
  categoryId,
  onCategoryChange,
  brands,
  brandId,
  onBrandChange,
  status,
  onStatusChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  priceError,
  pageSize,
  onPageSizeChange,
  optionsLoading,
  optionsError,
  onRetryOptions,
  onReset,
  total,
  isFetching,
  hasActiveFilters,
}: ProductFiltersProps) {
  return (
    <div className="space-y-3 border-b border-admin-border py-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label htmlFor="product-search" className={labelClass}>
            Tìm kiếm
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
            <input
              id="product-search"
              value={keyword}
              maxLength={200}
              onChange={(event) => onKeywordChange(event.target.value)}
              placeholder="Tìm theo tên sản phẩm..."
              className={`${fieldClass} pl-9 pr-9`}
            />
            {keyword && (
              <button
                type="button"
                aria-label="Xóa tìm kiếm"
                onClick={() => onKeywordChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-admin-muted hover:text-admin-main"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="product-category" className={labelClass}>
            Danh mục
          </label>
          <select
            id="product-category"
            value={categoryId ?? "all"}
            disabled={optionsLoading || Boolean(optionsError)}
            onChange={(event) =>
              onCategoryChange(
                event.target.value === "all" ? null : Number(event.target.value),
              )
            }
            className={fieldClass}
          >
            <option value="all">
              {optionsLoading ? "Đang tải..." : "Tất cả danh mục"}
            </option>
            {categories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="product-brand" className={labelClass}>
            Thương hiệu
          </label>
          <select
            id="product-brand"
            value={brandId ?? "all"}
            disabled={optionsLoading || Boolean(optionsError)}
            onChange={(event) =>
              onBrandChange(
                event.target.value === "all" ? null : Number(event.target.value),
              )
            }
            className={fieldClass}
          >
            <option value="all">
              {optionsLoading ? "Đang tải..." : "Tất cả thương hiệu"}
            </option>
            {brands.map((brand) => (
              <option key={brand.brandId} value={brand.brandId}>
                {brand.brandName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="product-status" className={labelClass}>
            Trạng thái
          </label>
          <select
            id="product-status"
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as ProductStatusFilter)
            }
            className={fieldClass}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Đã ẩn</option>
          </select>
        </div>

        <div>
          <label htmlFor="product-min-price" className={labelClass}>
            Giá từ
          </label>
          <input
            id="product-min-price"
            type="number"
            min={0}
            step={1000}
            value={minPrice}
            onChange={(event) => onMinPriceChange(event.target.value)}
            placeholder="0"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="product-max-price" className={labelClass}>
            Giá đến
          </label>
          <input
            id="product-max-price"
            type="number"
            min={0}
            step={1000}
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
            placeholder="Không giới hạn"
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="product-page-size" className={labelClass}>
            Hiển thị
          </label>
          <select
            id="product-page-size"
            value={pageSize}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value))
            }
            className={fieldClass}
          >
            <option value={15}>15 / trang</option>
            <option value={30}>30 / trang</option>
            <option value={50}>50 / trang</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={onReset}
            disabled={!hasActiveFilters}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-admin-primary-soft px-4 text-sm font-medium text-admin-main transition hover:bg-admin-primary-soft/70 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" />
            Xóa bộ lọc
          </button>
        </div>
      </div>

      {priceError && (
        <p role="alert" className="text-xs text-red-600">
          {priceError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-admin-muted">
          <span>Tổng: {total} sản phẩm</span>
          {isFetching && (
            <LoaderCircle className="h-4 w-4 animate-spin text-admin-primary" />
          )}
        </div>
        {optionsError && (
          <button
            type="button"
            onClick={onRetryOptions}
            className="text-xs font-medium text-admin-danger underline"
          >
            Không tải được danh mục/thương hiệu. Thử lại.
          </button>
        )}
      </div>
    </div>
  );
}
