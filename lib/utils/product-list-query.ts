import type {
  ProductListQuery,
  ProductSortBy,
  SortDirection,
} from "@/lib/api/types";
import {
  DEFAULT_PRODUCT_SORT_BY,
  DEFAULT_PRODUCT_SORT_DIRECTION,
  PRODUCT_PAGE_SIZE,
} from "@/lib/constants/product-list";

export type ProductListState = {
  page: number;
  keyword: string;
  categoryIds: number[];
  brandIds: number[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: ProductSortBy;
  direction: SortDirection;
};

const VALID_SORT_BY = new Set<ProductSortBy>(["name", "price", "createdAt"]);
const VALID_DIRECTION = new Set<SortDirection>(["asc", "desc"]);

function parsePage(value: string | null) {
  if (!value) return 0;

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function parseOptionalPrice(value: string | null) {
  if (!value) return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function parseIds(values: string[]) {
  const ids: number[] = [];
  const seen = new Set<number>();

  values.forEach((value) => {
    const parsed = Number.parseInt(value, 10);

    if (!Number.isFinite(parsed) || parsed <= 0 || seen.has(parsed)) return;

    seen.add(parsed);
    ids.push(parsed);
  });

  return ids;
}

export function parseProductListState(params: URLSearchParams): ProductListState {
  const minPrice = parseOptionalPrice(params.get("minPrice"));
  const maxPrice = parseOptionalPrice(params.get("maxPrice"));
  const hasInvalidPriceRange =
    minPrice !== null && maxPrice !== null && minPrice > maxPrice;
  const rawSortBy = params.get("sortBy") as ProductSortBy | null;
  const rawDirection = params.get("direction")?.toLowerCase() as
    | SortDirection
    | null;

  return {
    page: parsePage(params.get("page")),
    keyword: (params.get("keyword") ?? "").trim().slice(0, 200),
    categoryIds: parseIds(params.getAll("categoryIds")),
    brandIds: parseIds(params.getAll("brandIds")),
    minPrice: hasInvalidPriceRange ? null : minPrice,
    maxPrice: hasInvalidPriceRange ? null : maxPrice,
    sortBy:
      rawSortBy && VALID_SORT_BY.has(rawSortBy)
        ? rawSortBy
        : DEFAULT_PRODUCT_SORT_BY,
    direction:
      rawDirection && VALID_DIRECTION.has(rawDirection)
        ? rawDirection
        : DEFAULT_PRODUCT_SORT_DIRECTION,
  };
}

export function serializeProductListState(state: ProductListState) {
  const params = new URLSearchParams();

  if (state.page > 0) {
    params.set("page", String(state.page));
  }

  if (state.keyword) {
    params.set("keyword", state.keyword);
  }

  state.categoryIds.forEach((id) => {
    params.append("categoryIds", String(id));
  });

  state.brandIds.forEach((id) => {
    params.append("brandIds", String(id));
  });

  if (state.minPrice !== null) {
    params.set("minPrice", String(state.minPrice));
  }

  if (state.maxPrice !== null) {
    params.set("maxPrice", String(state.maxPrice));
  }

  if (state.sortBy !== DEFAULT_PRODUCT_SORT_BY) {
    params.set("sortBy", state.sortBy);
  }

  if (state.direction !== DEFAULT_PRODUCT_SORT_DIRECTION) {
    params.set("direction", state.direction);
  }

  return params.toString();
}

export function toProductListQuery(state: ProductListState): ProductListQuery {
  return {
    page: state.page,
    size: PRODUCT_PAGE_SIZE,
    keyword: state.keyword || undefined,
    categoryIds: state.categoryIds.length ? state.categoryIds : undefined,
    brandIds: state.brandIds.length ? state.brandIds : undefined,
    minPrice: state.minPrice ?? undefined,
    maxPrice: state.maxPrice ?? undefined,
    sortBy: state.sortBy,
    direction: state.direction,
  };
}

export function buildProductListParams(query: ProductListQuery) {
  const params = new URLSearchParams();

  if (query.page !== undefined) {
    params.set("page", String(query.page));
  }

  if (query.size !== undefined) {
    params.set("size", String(query.size));
  }

  const keyword = query.keyword?.trim();
  if (keyword) {
    params.set("keyword", keyword);
  }

  query.categoryIds?.forEach((id) => {
    params.append("categoryIds", String(id));
  });

  if (query.parentCategoryId !== undefined) {
    params.set("parentCategoryId", String(query.parentCategoryId));
  }

  query.brandIds?.forEach((id) => {
    params.append("brandIds", String(id));
  });

  if (query.minPrice !== undefined) {
    params.set("minPrice", String(query.minPrice));
  }

  if (query.maxPrice !== undefined) {
    params.set("maxPrice", String(query.maxPrice));
  }

  if (query.sortBy) {
    params.set("sortBy", query.sortBy);
  }

  if (query.direction) {
    params.set("direction", query.direction);
  }

  return params;
}

export function hasActiveFilters(state: ProductListState) {
  return Boolean(
    state.keyword ||
      state.categoryIds.length ||
      state.brandIds.length ||
      state.minPrice !== null ||
      state.maxPrice !== null,
  );
}

export function countActiveFilters(state: ProductListState) {
  return (
    (state.keyword ? 1 : 0) +
    state.categoryIds.length +
    state.brandIds.length +
    (state.minPrice !== null || state.maxPrice !== null ? 1 : 0)
  );
}

export function parsePriceInput(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return { value: null, invalid: false };
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return { value: null, invalid: true };
  }

  return { value: parsed, invalid: false };
}
