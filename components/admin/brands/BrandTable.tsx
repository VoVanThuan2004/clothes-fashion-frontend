"use client";

import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import type { Brand } from "@/lib/api/types";
import { formatDateTime } from "@/lib/utils/format-date";
import { AdminTable, TableIconButton } from "@/components/admin/table";
import type { AdminTableColumn } from "@/components/admin/table";

export type BrandSortKey = "brandName" | "createdAt" | "updatedAt";
export type BrandSortDirection = "asc" | "desc";

type BrandTableProps = {
  brands: Brand[];
  page: number;
  pageSize: number;
  total: number;
  sortKey: BrandSortKey;
  sortDirection: BrandSortDirection;
  highlightedId?: number | null;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyState?: ReactNode;
  onSort: (key: BrandSortKey) => void;
  onPageChange: (page: number) => void;
  onEdit: (brand: Brand) => void;
  onDelete: (brand: Brand) => void;
};

export function BrandTable({
  brands,
  page,
  pageSize,
  total,
  sortKey,
  sortDirection,
  highlightedId,
  loading,
  error,
  onRetry,
  emptyState,
  onSort,
  onPageChange,
  onEdit,
  onDelete,
}: BrandTableProps) {
  const columns: AdminTableColumn<Brand>[] = [
    {
      key: "index",
      header: "#",
      width: 60,
      className: "text-admin-muted",
      cell: (_, index) => index + 1,
    },
    {
      key: "brandName",
      header: "Tên thương hiệu",
      sortable: true,
      cell: (brand) => <span className="truncate font-medium">{brand.brandName}</span>,
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      width: 150,
      hideBelow: "sm",
      sortable: true,
      className: "text-xs text-admin-muted",
      cell: (brand) => formatDateTime(brand.createdAt),
    },
    {
      key: "updatedAt",
      header: "Cập nhật",
      width: 150,
      hideBelow: "md",
      sortable: true,
      className: "text-xs text-admin-muted",
      cell: (brand) => formatDateTime(brand.updatedAt),
    },
    {
      key: "actions",
      header: "Thao tác",
      width: 96,
      align: "right",
      cell: (brand) => (
        <div className="flex items-center justify-end gap-1">
          <TableIconButton
            label={`Sửa ${brand.brandName}`}
            title="Sửa"
            onClick={() => onEdit(brand)}
          >
            <Pencil className="h-4 w-4" />
          </TableIconButton>
          <TableIconButton
            label={`Xóa ${brand.brandName}`}
            title="Xóa"
            danger
            onClick={() => onDelete(brand)}
          >
            <Trash2 className="h-4 w-4" />
          </TableIconButton>
        </div>
      ),
    },
  ];

  return (
    <AdminTable
      columns={columns}
      data={brands}
      getRowId={(brand) => brand.brandId}
      loading={loading}
      skeletonRows={6}
      error={error}
      errorMessage="Không thể tải thương hiệu."
      onRetry={onRetry}
      emptyState={emptyState}
      sort={{
        key: sortKey,
        direction: sortDirection,
        onSort: (key) => onSort(key as BrandSortKey),
      }}
      pagination={{ page, pageSize, total, onPageChange }}
      rowClassName={(brand) =>
        highlightedId === brand.brandId ? "bg-admin-primary-soft" : undefined
      }
    />
  );
}
