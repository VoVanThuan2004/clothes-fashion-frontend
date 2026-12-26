import type { ReactNode } from "react";

export type AdminTableAlign = "left" | "center" | "right";
export type AdminTableBreakpoint = "sm" | "md" | "lg" | "xl";

export interface AdminTableColumn<T> {
  key: string;
  header: ReactNode;
  cell?: (row: T, index: number) => ReactNode;
  width?: number;
  align?: AdminTableAlign;
  hideBelow?: AdminTableBreakpoint;
  sortable?: boolean;
  sortKey?: string;
  className?: string;
  headerClassName?: string;
}

export interface AdminTableSort {
  key: string;
  direction: "asc" | "desc";
  onSort: (key: string) => void;
}

export interface AdminTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export interface AdminTableProps<T> {
  columns: AdminTableColumn<T>[];
  data: T[];
  getRowId: (row: T, index: number) => string | number;
  loading?: boolean;
  skeletonRows?: number;
  error?: unknown;
  errorMessage?: string;
  onRetry?: () => void;
  emptyState?: ReactNode;
  sort?: AdminTableSort;
  pagination?: AdminTablePagination;
  renderRow?: (row: T, index: number) => ReactNode;
  rowClassName?: (row: T, index: number) => string | undefined;
  minWidth?: number;
  className?: string;
}
