"use client";

import type { Brand, CategoryNode } from "@/lib/api/types";
import { BrandFilter } from "./BrandFilter";
import { CategoryFilter } from "./CategoryFilter";
import { PriceFilter } from "./PriceFilter";

type ProductFilterPanelProps = {
  categories: CategoryNode[];
  categoriesLoading: boolean;
  categoriesError: boolean;
  selectedCategoryIds: number[];
  onToggleCategory: (categoryId: number) => void;
  brands: Brand[];
  brandsLoading: boolean;
  brandsError: boolean;
  selectedBrandIds: number[];
  onToggleBrand: (brandId: number) => void;
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  priceError: string | null;
};

export function ProductFilterPanel({
  categories,
  categoriesLoading,
  categoriesError,
  selectedCategoryIds,
  onToggleCategory,
  brands,
  brandsLoading,
  brandsError,
  selectedBrandIds,
  onToggleBrand,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  priceError,
}: ProductFilterPanelProps) {
  return (
    <div className="space-y-4 rounded-card border border-border/70 bg-surface p-4 shadow-card">
      <CategoryFilter
        categories={categories}
        isLoading={categoriesLoading}
        isError={categoriesError}
        selectedIds={selectedCategoryIds}
        onToggle={onToggleCategory}
      />
      <BrandFilter
        brands={brands}
        isLoading={brandsLoading}
        isError={brandsError}
        selectedIds={selectedBrandIds}
        onToggle={onToggleBrand}
      />
      <PriceFilter
        minValue={minPrice}
        maxValue={maxPrice}
        onMinChange={onMinPriceChange}
        onMaxChange={onMaxPriceChange}
        error={priceError}
      />
    </div>
  );
}
