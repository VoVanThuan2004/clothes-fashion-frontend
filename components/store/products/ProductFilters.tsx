"use client";

import { useState } from "react";

import type { Brand, CategoryNode } from "@/lib/api/types";
import {
  parsePriceInput,
  type ProductListState,
} from "@/lib/utils/product-list-query";
import { FilterActions } from "./FilterActions";
import { ProductFilterPanel } from "./ProductFilterPanel";

export type ProductFilterValues = {
  categoryIds: number[];
  brandIds: number[];
  minPrice: number | null;
  maxPrice: number | null;
};

type ProductFiltersProps = {
  state: ProductListState;
  categories: CategoryNode[];
  categoriesLoading: boolean;
  categoriesError: boolean;
  brands: Brand[];
  brandsLoading: boolean;
  brandsError: boolean;
  onApply: (values: ProductFilterValues) => void;
  onClear: () => void;
};

export function ProductFilters({
  state,
  categories,
  categoriesLoading,
  categoriesError,
  brands,
  brandsLoading,
  brandsError,
  onApply,
  onClear,
}: ProductFiltersProps) {
  const [draftCategoryIds, setDraftCategoryIds] = useState(state.categoryIds);
  const [draftBrandIds, setDraftBrandIds] = useState(state.brandIds);
  const [draftMinPrice, setDraftMinPrice] = useState(
    state.minPrice === null ? "" : String(state.minPrice),
  );
  const [draftMaxPrice, setDraftMaxPrice] = useState(
    state.maxPrice === null ? "" : String(state.maxPrice),
  );

  const minParsed = parsePriceInput(draftMinPrice);
  const maxParsed = parsePriceInput(draftMaxPrice);
  const priceError = minParsed.invalid
    ? "Giá tối thiểu không hợp lệ."
    : maxParsed.invalid
      ? "Giá tối đa không hợp lệ."
      : minParsed.value !== null &&
          maxParsed.value !== null &&
          minParsed.value > maxParsed.value
        ? "Giá tối thiểu không được lớn hơn giá tối đa"
        : null;

  const handleToggleCategory = (categoryId: number) => {
    setDraftCategoryIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  };

  const handleToggleBrand = (brandId: number) => {
    setDraftBrandIds((current) =>
      current.includes(brandId)
        ? current.filter((id) => id !== brandId)
        : [...current, brandId],
    );
  };

  const handleApply = () => {
    if (priceError) return;

    onApply({
      categoryIds: draftCategoryIds,
      brandIds: draftBrandIds,
      minPrice: minParsed.value,
      maxPrice: maxParsed.value,
    });
  };

  const handleClear = () => {
    setDraftCategoryIds([]);
    setDraftBrandIds([]);
    setDraftMinPrice("");
    setDraftMaxPrice("");
    onClear();
  };

  return (
    <div className="space-y-4">
      <ProductFilterPanel
        categories={categories}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        selectedCategoryIds={draftCategoryIds}
        onToggleCategory={handleToggleCategory}
        brands={brands}
        brandsLoading={brandsLoading}
        brandsError={brandsError}
        selectedBrandIds={draftBrandIds}
        onToggleBrand={handleToggleBrand}
        minPrice={draftMinPrice}
        maxPrice={draftMaxPrice}
        onMinPriceChange={setDraftMinPrice}
        onMaxPriceChange={setDraftMaxPrice}
        priceError={priceError}
      />
      <FilterActions
        onApply={handleApply}
        onClear={handleClear}
        disabled={Boolean(priceError)}
      />
    </div>
  );
}
