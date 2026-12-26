"use client";

import type { ReactNode } from "react";
import type { Category } from "@/lib/api/types";
import { AdminTable } from "@/components/admin/table";
import type { AdminTableColumn } from "@/components/admin/table";
import { CategoryRow } from "./CategoryRow";

const columns: AdminTableColumn<Category>[] = [
  { key: "categoryName", header: "Tên danh mục" },
  { key: "createdAt", header: "Ngày tạo", width: 150, hideBelow: "md" },
  { key: "updatedAt", header: "Cập nhật", width: 150, hideBelow: "md" },
  { key: "actions", header: "Thao tác", width: 132, align: "right" },
];

type CategoryTableProps = {
  categories: Category[];
  expandCategoryId?: number | null;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyState?: ReactNode;
  onEdit: (category: Category) => void;
  onAddChild: (parent: Category) => void;
  onDelete: (category: Category) => void;
  onChildrenLoaded: (categories: Category[]) => void;
};

export function CategoryTable({
  categories,
  expandCategoryId,
  loading,
  error,
  onRetry,
  emptyState,
  onEdit,
  onAddChild,
  onDelete,
  onChildrenLoaded,
}: CategoryTableProps) {
  return (
    <AdminTable
      columns={columns}
      data={categories}
      getRowId={(category) => category.categoryId}
      loading={loading}
      skeletonRows={5}
      error={error}
      errorMessage="Không thể tải danh mục."
      onRetry={onRetry}
      emptyState={emptyState}
      renderRow={(category) => (
        <CategoryRow
          category={category}
          depth={0}
          expandCategoryId={expandCategoryId}
          onEdit={onEdit}
          onAddChild={onAddChild}
          onDelete={onDelete}
          onChildrenLoaded={onChildrenLoaded}
        />
      )}
    />
  );
}
