"use client";

import type { ReactNode } from "react";
import {
  Eye,
  EyeOff,
  Images,
  Layers,
  LoaderCircle,
  Pencil,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import type { Product, ProductSortBy, SortDirection } from "@/lib/api/types";
import { cn } from "@/lib/utils/cn";
import { formatCurrency } from "@/lib/utils/format-currency";
import { formatDateTime } from "@/lib/utils/format-date";
import { AdminTable, TableIconButton } from "@/components/admin/table";
import type { AdminTableColumn } from "@/components/admin/table";
import { ProductThumbnail } from "./ProductThumbnail";

type ProductTableProps = {
  products: Product[];
  page: number;
  pageSize: number;
  total: number;
  sortKey: ProductSortBy;
  sortDirection: SortDirection;
  highlightedId?: number | null;
  togglingId?: number | null;
  categoryNames: Map<number, string>;
  brandNames: Map<number, string>;
  loading?: boolean;
  error?: unknown;
  errorMessage?: string;
  onRetry?: () => void;
  emptyState?: ReactNode;
  onSort: (key: ProductSortBy) => void;
  onPageChange: (page: number) => void;
  onEdit: (product: Product) => void;
  onOpenMedia: (product: Product) => void;
  onOpenOptions: (product: Product) => void;
  onOpenVariants: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleActive: (product: Product) => void;
};

function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-gray-100 text-gray-600",
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-gray-400",
        )}
      />
      {active ? "Đang bán" : "Đã ẩn"}
    </span>
  );
}

export function ProductTable({
  products,
  page,
  pageSize,
  total,
  sortKey,
  sortDirection,
  highlightedId,
  togglingId,
  categoryNames,
  brandNames,
  loading,
  error,
  errorMessage,
  onRetry,
  emptyState,
  onSort,
  onPageChange,
  onEdit,
  onOpenMedia,
  onOpenOptions,
  onOpenVariants,
  onDelete,
  onToggleActive,
}: ProductTableProps) {
  const columns: AdminTableColumn<Product>[] = [
    {
      key: "image",
      header: "Ảnh",
      width: 64,
      cell: (product) => (
        <ProductThumbnail
          src={product.imagePath}
          alt={product.name}
          className="h-11 w-11"
        />
      ),
    },
    {
      key: "productId",
      header: "ID",
      width: 70,
      hideBelow: "md",
      className: "text-xs text-admin-muted",
      cell: (product) => `#${product.productId}`,
    },
    {
      key: "name",
      header: "Sản phẩm",
      sortable: true,
      cell: (product) => (
        <span className="truncate font-medium">{product.name}</span>
      ),
    },
    {
      key: "category",
      header: "Danh mục",
      width: 150,
      hideBelow: "lg",
      className: "truncate text-xs text-admin-muted",
      cell: (product) =>
        product.categoryId
          ? (categoryNames.get(product.categoryId) ??
            `#${product.categoryId}`)
          : "—",
    },
    {
      key: "brand",
      header: "Thương hiệu",
      width: 140,
      hideBelow: "xl",
      className: "truncate text-xs text-admin-muted",
      cell: (product) =>
        product.brandId
          ? (brandNames.get(product.brandId) ?? `#${product.brandId}`)
          : "—",
    },
    {
      key: "price",
      header: "Giá",
      width: 120,
      align: "right",
      sortable: true,
      cell: (product) => (
        <span className="font-medium">{formatCurrency(product.price)}</span>
      ),
    },
    {
      key: "active",
      header: "Trạng thái",
      width: 120,
      cell: (product) => <ActiveBadge active={product.active} />,
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      width: 140,
      hideBelow: "sm",
      sortable: true,
      className: "text-xs text-admin-muted",
      cell: (product) => formatDateTime(product.createdAt),
    },
    {
      key: "updatedAt",
      header: "Cập nhật",
      width: 140,
      hideBelow: "xl",
      className: "text-xs text-admin-muted",
      cell: (product) => formatDateTime(product.updatedAt),
    },
    {
      key: "features",
      header: "Tính năng",
      width: 124,
      align: "right",
      hideBelow: "xl",
      cell: (product) => (
        <div className="flex items-center justify-end gap-1">
          <TableIconButton
            label={`Quản lý media ${product.name}`}
            title="Quản lý media"
            onClick={() => onOpenMedia(product)}
          >
            <Images className="h-4 w-4" />
          </TableIconButton>
          <TableIconButton
            label={`Quản lý options ${product.name}`}
            title="Quản lý options"
            onClick={() => onOpenOptions(product)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </TableIconButton>
          <TableIconButton
            label={`Quản lý variants ${product.name}`}
            title="Quản lý variants"
            onClick={() => onOpenVariants(product)}
          >
            <Layers className="h-4 w-4" />
          </TableIconButton>
        </div>
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      width: 128,
      align: "right",
      cell: (product) => {
        const toggling = togglingId === product.productId;

        return (
          <div className="flex items-center justify-end gap-1">
            <TableIconButton
              label={
                product.active
                  ? `Tắt hiển thị ${product.name}`
                  : `Bật hiển thị ${product.name}`
              }
              title={product.active ? "Tắt hiển thị" : "Bật hiển thị"}
              disabled={toggling}
              onClick={() => onToggleActive(product)}
            >
              {toggling ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : product.active ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </TableIconButton>
            <TableIconButton
              label={`Sửa ${product.name}`}
              title="Sửa"
              onClick={() => onEdit(product)}
            >
              <Pencil className="h-4 w-4" />
            </TableIconButton>
            <TableIconButton
              label={`Xóa ${product.name}`}
              title="Xóa"
              danger
              onClick={() => onDelete(product)}
            >
              <Trash2 className="h-4 w-4" />
            </TableIconButton>
          </div>
        );
      },
    },
  ];

  return (
    <AdminTable
      columns={columns}
      data={products}
      getRowId={(product) => product.productId}
      loading={loading}
      skeletonRows={6}
      error={error}
      errorMessage={errorMessage ?? "Không thể tải sản phẩm."}
      onRetry={onRetry}
      emptyState={emptyState}
      sort={{
        key: sortKey,
        direction: sortDirection,
        onSort: (key) => onSort(key as ProductSortBy),
      }}
      pagination={{ page, pageSize, total, onPageChange }}
      rowClassName={(product) =>
        highlightedId === product.productId
          ? "bg-admin-primary-soft"
          : undefined
      }
      minWidth={720}
    />
  );
}
