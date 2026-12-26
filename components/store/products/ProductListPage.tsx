"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useProductList } from "@/hooks/useProductList";
import { usePublicBrands } from "@/hooks/usePublicBrands";
import { usePublicCategoryTree } from "@/hooks/usePublicCategoryTree";
import type { ProductSortBy, SortDirection } from "@/lib/api/types";
import { PRODUCT_LIST_TAGLINE } from "@/lib/constants/product-list";
import {
  countActiveFilters,
  hasActiveFilters,
  parseProductListState,
  serializeProductListState,
  toProductListQuery,
  type ProductListState,
} from "@/lib/utils/product-list-query";
import { ActiveFilterChips } from "./ActiveFilterChips";
import { ProductEmptyState } from "./ProductEmptyState";
import { ProductErrorState } from "./ProductErrorState";
import { ProductFilters, type ProductFilterValues } from "./ProductFilters";
import { ProductFilterSheet } from "./ProductFilterSheet";
import { ProductGrid } from "./ProductGrid";
import { ProductGridSkeleton } from "./ProductGridSkeleton";
import { ProductPagination } from "./ProductPagination";
import { ProductToolbar } from "./ProductToolbar";

const numberFormatter = new Intl.NumberFormat("vi-VN");

function getErrorMessage(error: unknown) {
  const status = (error as { response?: { status?: number } }).response?.status;
  const message = error instanceof Error ? error.message : "";

  if (status === 401 || status === 403 || !message || /token/i.test(message)) {
    return "Không thể tải danh sách sản phẩm. Vui lòng thử lại sau.";
  }

  return message;
}

export function ProductListPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const state = useMemo(
    () => parseProductListState(new URLSearchParams(searchParamsString)),
    [searchParamsString],
  );

  const productQuery = useProductList(toProductListQuery(state));
  const categoryTreeQuery = usePublicCategoryTree();
  const brandsQuery = usePublicBrands();

  const categories = useMemo(
    () => categoryTreeQuery.data ?? [],
    [categoryTreeQuery.data],
  );
  const brands = useMemo(() => brandsQuery.data ?? [], [brandsQuery.data]);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchResetKey, setSearchResetKey] = useState(0);
  const gridRef = useRef<HTMLElement | null>(null);

  const navigate = useCallback(
    (nextState: ProductListState, mode: "push" | "replace" = "push") => {
      const queryString = serializeProductListState(nextState);
      const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
      const currentUrl = searchParamsString
        ? `${pathname}?${searchParamsString}`
        : pathname;

      if (nextUrl === currentUrl) return;

      if (mode === "replace") {
        router.replace(nextUrl, { scroll: false });
      } else {
        router.push(nextUrl, { scroll: false });
      }
    },
    [pathname, router, searchParamsString],
  );

  const applyPatch = useCallback(
    (
      patch: Partial<ProductListState>,
      options: { resetPage?: boolean; mode?: "push" | "replace" } = {},
    ) => {
      const nextState = { ...state, ...patch };

      if (options.resetPage !== false) {
        nextState.page = 0;
      }

      navigate(nextState, options.mode ?? "push");
    },
    [navigate, state],
  );

  useEffect(() => {
    const totalPages = productQuery.data?.totalPages;

    if (typeof totalPages !== "number" || state.page === 0) return;

    if (state.page >= totalPages) {
      applyPatch({ page: 0 }, { resetPage: false, mode: "replace" });
    }
  }, [applyPatch, productQuery.data?.totalPages, state.page]);

  const activeFilterCount = countActiveFilters(state);
  const filtersActive = hasActiveFilters(state);

  const handleCloseFilters = useCallback(() => {
    setIsFilterOpen(false);
  }, []);

  const handleSearch = useCallback(
    (keyword: string) => {
      applyPatch({ keyword });
    },
    [applyPatch],
  );

  const handleApplyFilters = useCallback(
    (values: ProductFilterValues) => {
      applyPatch(values);
      setIsFilterOpen(false);
    },
    [applyPatch],
  );

  const handleClearFilters = useCallback(() => {
    setSearchResetKey((key) => key + 1);
    setIsFilterOpen(false);
    applyPatch({
      keyword: "",
      categoryIds: [],
      brandIds: [],
      minPrice: null,
      maxPrice: null,
    });
  }, [applyPatch]);

  const handleSortChange = useCallback(
    (sortBy: ProductSortBy, direction: SortDirection) => {
      applyPatch({ sortBy, direction });
    },
    [applyPatch],
  );

  const handlePageChange = useCallback(
    (nextPage: number) => {
      applyPatch({ page: nextPage }, { resetPage: false });
      window.requestAnimationFrame(() => {
        gridRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    },
    [applyPatch],
  );

  const handleRemoveCategory = useCallback(
    (categoryId: number) => {
      applyPatch({
        categoryIds: state.categoryIds.filter((id) => id !== categoryId),
      });
    },
    [applyPatch, state.categoryIds],
  );

  const handleRemoveBrand = useCallback(
    (brandId: number) => {
      applyPatch({
        brandIds: state.brandIds.filter((id) => id !== brandId),
      });
    },
    [applyPatch, state.brandIds],
  );

  const handleRemovePrice = useCallback(() => {
    applyPatch({ minPrice: null, maxPrice: null });
  }, [applyPatch]);

  const handleRemoveKeyword = useCallback(() => {
    setSearchResetKey((key) => key + 1);
    applyPatch({ keyword: "" });
  }, [applyPatch]);

  const categoryNames = useMemo(() => {
    const map = new Map<number, string>();

    categories.forEach((category) => {
      map.set(category.categoryId, category.categoryName);
      category.children.forEach((child) => {
        map.set(child.categoryId, child.categoryName);
      });
    });

    return map;
  }, [categories]);

  const brandNames = useMemo(
    () => new Map(brands.map((brand) => [brand.brandId, brand.brandName])),
    [brands],
  );

  const filterKey = [
    state.categoryIds.join(","),
    state.brandIds.join(","),
    state.minPrice ?? "",
    state.maxPrice ?? "",
  ].join("|");

  const products = productQuery.data?.content ?? [];
  const totalElements = productQuery.data?.totalElements ?? 0;
  const totalPages = productQuery.data?.totalPages ?? 0;
  const isPending = productQuery.isPending;
  const isError = productQuery.isError;
  const countLabel = isPending
    ? "Đang tải sản phẩm..."
    : isError
      ? "Danh sách sản phẩm"
      : `${numberFormatter.format(totalElements)} mặt hàng`;

  const filterControls = (
    <ProductFilters
      key={filterKey}
      state={state}
      categories={categories}
      categoriesLoading={categoryTreeQuery.isPending}
      categoriesError={categoryTreeQuery.isError}
      brands={brands}
      brandsLoading={brandsQuery.isPending}
      brandsError={brandsQuery.isError}
      onApply={handleApplyFilters}
      onClear={handleClearFilters}
    />
  );

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs font-semibold text-text-muted">
          <li>
            <Link href="/" className="transition hover:text-ink">
              Trang chủ
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            Sản phẩm
          </li>
        </ol>
      </nav>

      <header className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
            SẢN PHẨM
          </h1>
          <p className="mt-2 text-sm font-semibold text-text-muted">
            {countLabel}
          </p>
        </div>
        <p className="max-w-xl text-sm leading-6 text-text-muted">
          {PRODUCT_LIST_TAGLINE}
        </p>
      </header>

      <div className="mt-6">
        <ProductToolbar
          keyword={state.keyword}
          onSearch={handleSearch}
          searchResetKey={searchResetKey}
          sortBy={state.sortBy}
          direction={state.direction}
          onSortChange={handleSortChange}
          onOpenFilters={() => setIsFilterOpen(true)}
          activeFilterCount={activeFilterCount}
        />
      </div>

      <ActiveFilterChips
        state={state}
        categoryNames={categoryNames}
        brandNames={brandNames}
        onRemoveCategory={handleRemoveCategory}
        onRemoveBrand={handleRemoveBrand}
        onRemovePrice={handleRemovePrice}
        onRemoveKeyword={handleRemoveKeyword}
        onClearAll={handleClearFilters}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24">{filterControls}</div>
        </aside>

        <section ref={gridRef} className="min-w-0 scroll-mt-24">
          {isPending ? (
            <ProductGridSkeleton />
          ) : isError ? (
            <ProductErrorState
              message={getErrorMessage(productQuery.error)}
              onRetry={() => productQuery.refetch()}
            />
          ) : products.length === 0 ? (
            <ProductEmptyState
              onClearFilters={handleClearFilters}
              hasFilters={filtersActive}
            />
          ) : (
            <>
              <ProductGrid products={products} />
              <ProductPagination
                page={state.page}
                totalPages={totalPages}
                first={productQuery.data?.first ?? true}
                last={productQuery.data?.last ?? true}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </div>

      <ProductFilterSheet
        open={isFilterOpen}
        onClose={handleCloseFilters}
      >
        {filterControls}
      </ProductFilterSheet>
    </main>
  );
}
