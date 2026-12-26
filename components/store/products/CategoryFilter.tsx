"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

import type { CategoryNode } from "@/lib/api/types";
import { cn } from "@/lib/utils/cn";
import { FilterSection } from "./FilterSection";

type CategoryFilterProps = {
  categories: CategoryNode[];
  isLoading: boolean;
  isError: boolean;
  selectedIds: number[];
  onToggle: (categoryId: number) => void;
};

type CategoryBranchProps = {
  category: CategoryNode;
  selectedIds: number[];
  onToggle: (categoryId: number) => void;
};

function CategoryBranch({
  category,
  selectedIds,
  onToggle,
}: CategoryBranchProps) {
  const [isExpanded, setIsExpanded] = useState(() =>
    category.children.some((child) => selectedIds.includes(child.categoryId)),
  );
  const hasChildren = category.children.length > 0;

  return (
    <div>
      <div className="flex items-center gap-1">
        {hasChildren ? (
          <button
            type="button"
            aria-label={
              isExpanded
                ? `Thu gọn danh mục ${category.categoryName}`
                : `Mở rộng danh mục ${category.categoryName}`
            }
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((expanded) => !expanded)}
            className="grid h-5 w-5 shrink-0 place-items-center rounded text-text-muted transition hover:bg-primary/20 hover:text-ink"
          >
            <ChevronRight
              className={cn(
                "h-3.5 w-3.5 transition",
                isExpanded && "rotate-90",
              )}
            />
          </button>
        ) : (
          <span className="h-5 w-5 shrink-0" />
        )}

        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-1 text-sm text-text-muted transition hover:text-ink">
          <input
            type="checkbox"
            checked={selectedIds.includes(category.categoryId)}
            onChange={() => onToggle(category.categoryId)}
            className="h-4 w-4 shrink-0 accent-primary"
          />
          <span className="truncate">{category.categoryName}</span>
        </label>
      </div>

      {hasChildren && isExpanded && (
        <ul className="mt-1 space-y-1 pl-7">
          {category.children.map((child) => (
            <li key={child.categoryId}>
              <label className="flex cursor-pointer items-center gap-2 py-1 text-sm text-text-muted transition hover:text-ink">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(child.categoryId)}
                  onChange={() => onToggle(child.categoryId)}
                  className="h-4 w-4 shrink-0 accent-primary"
                />
                <span className="truncate">{child.categoryName}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CategoryFilter({
  categories,
  isLoading,
  isError,
  selectedIds,
  onToggle,
}: CategoryFilterProps) {
  return (
    <FilterSection title="Danh mục">
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-4 w-3/4 animate-pulse rounded bg-border/50"
            />
          ))}
        </div>
      ) : isError ? (
        <p className="text-sm text-red-600">Không thể tải danh mục.</p>
      ) : categories.length === 0 ? (
        <p className="text-sm text-text-muted">Chưa có danh mục.</p>
      ) : (
        <div className="space-y-1.5">
          {categories.map((category) => (
            <CategoryBranch
              key={category.categoryId}
              category={category}
              selectedIds={selectedIds}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </FilterSection>
  );
}
