import type { ProductSortBy, SortDirection } from "@/lib/api/types";

export const PRODUCT_PAGE_SIZE = 15;

export const PRODUCT_LIST_TAGLINE =
  "Chọn trang phục hợp gu, chất liệu dễ chịu và tinh thần streetwear đúng chất VT Shop.";

export const DEFAULT_PRODUCT_SORT_BY: ProductSortBy = "createdAt";
export const DEFAULT_PRODUCT_SORT_DIRECTION: SortDirection = "desc";

export type ProductSortOption = {
  label: string;
  sortBy: ProductSortBy;
  direction: SortDirection;
};

export const PRODUCT_SORT_OPTIONS: ProductSortOption[] = [
  { label: "Mới nhất", sortBy: "createdAt", direction: "desc" },
  { label: "Cũ nhất", sortBy: "createdAt", direction: "asc" },
  { label: "Giá tăng dần", sortBy: "price", direction: "asc" },
  { label: "Giá giảm dần", sortBy: "price", direction: "desc" },
  { label: "Tên A–Z", sortBy: "name", direction: "asc" },
  { label: "Tên Z–A", sortBy: "name", direction: "desc" },
];

export type PriceFilterChip = {
  label: string;
  min: number | null;
  max: number | null;
};

export const PRICE_FILTER_CHIPS: PriceFilterChip[] = [
  { label: "Dưới 200.000đ", min: null, max: 200_000 },
  { label: "200.000đ – 500.000đ", min: 200_000, max: 500_000 },
  { label: "500.000đ – 1.000.000đ", min: 500_000, max: 1_000_000 },
  { label: "Trên 1.000.000đ", min: 1_000_000, max: null },
];
