"use client";

import { PRICE_FILTER_CHIPS } from "@/lib/constants/product-list";
import { cn } from "@/lib/utils/cn";
import { FilterSection } from "./FilterSection";

type PriceFilterProps = {
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  error: string | null;
};

export function PriceFilter({
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  error,
}: PriceFilterProps) {
  return (
    <FilterSection title="Khoảng giá">
      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="sr-only">Giá tối thiểu</span>
          <input
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            value={minValue}
            onChange={(event) => onMinChange(event.target.value)}
            placeholder="Từ"
            className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm outline-none transition placeholder:text-text-muted/70 focus:border-primary"
          />
        </label>
        <label className="block">
          <span className="sr-only">Giá tối đa</span>
          <input
            type="number"
            min={0}
            step={1000}
            inputMode="numeric"
            value={maxValue}
            onChange={(event) => onMaxChange(event.target.value)}
            placeholder="Đến"
            className="h-10 w-full rounded-control border border-border bg-surface px-3 text-sm outline-none transition placeholder:text-text-muted/70 focus:border-primary"
          />
        </label>
      </div>

      {error && (
        <p className="mt-2 text-xs font-medium text-red-600">{error}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {PRICE_FILTER_CHIPS.map((chip) => {
          const isActive =
            minValue === (chip.min === null ? "" : String(chip.min)) &&
            maxValue === (chip.max === null ? "" : String(chip.max));

          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                onMinChange(chip.min === null ? "" : String(chip.min));
                onMaxChange(chip.max === null ? "" : String(chip.max));
              }}
              className={cn(
                "rounded-full border px-2.5 py-1 text-xs font-semibold transition",
                isActive
                  ? "border-primary bg-primary text-ink"
                  : "border-border bg-surface text-text-muted hover:border-primary hover:text-ink",
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
    </FilterSection>
  );
}
