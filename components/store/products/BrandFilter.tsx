"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import type { Brand } from "@/lib/api/types";
import { FilterSection } from "./FilterSection";

type BrandFilterProps = {
  brands: Brand[];
  isLoading: boolean;
  isError: boolean;
  selectedIds: number[];
  onToggle: (brandId: number) => void;
};

export function BrandFilter({
  brands,
  isLoading,
  isError,
  selectedIds,
  onToggle,
}: BrandFilterProps) {
  const [search, setSearch] = useState("");

  const filteredBrands = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");

    if (!query) return brands;

    return brands.filter((brand) =>
      brand.brandName.toLocaleLowerCase("vi").includes(query),
    );
  }, [brands, search]);

  if (isError) return null;

  return (
    <FilterSection title="Thương hiệu">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm thương hiệu..."
          aria-label="Tìm thương hiệu"
          className="h-10 w-full rounded-control border border-border bg-surface pl-9 pr-3 text-sm outline-none transition placeholder:text-text-muted/70 focus:border-primary"
        />
      </div>

      {isLoading ? (
        <div className="mt-3 space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-4 w-2/3 animate-pulse rounded bg-border/50"
            />
          ))}
        </div>
      ) : brands.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">Chưa có thương hiệu.</p>
      ) : filteredBrands.length === 0 ? (
        <p className="mt-3 text-sm text-text-muted">
          Không tìm thấy thương hiệu.
        </p>
      ) : (
        <div className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1">
          {filteredBrands.map((brand) => (
            <label
              key={brand.brandId}
              className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm text-text-muted transition hover:text-ink"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(brand.brandId)}
                onChange={() => onToggle(brand.brandId)}
                className="h-4 w-4 shrink-0 accent-primary"
              />
              <span className="truncate">{brand.brandName}</span>
            </label>
          ))}
        </div>
      )}
    </FilterSection>
  );
}
