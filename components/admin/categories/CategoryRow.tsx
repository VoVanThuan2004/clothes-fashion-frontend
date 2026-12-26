"use client";

import { ChevronRight, LoaderCircle, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useCategoryChildren } from "@/hooks/useCategoryTree";
import type { Category } from "@/lib/api/types";
import { formatDateTime } from "@/lib/utils/format-date";
import { TableCell, TableIconButton, TableRow } from "@/components/admin/table";

type CategoryRowProps = {
  category: Category;
  depth: number;
  expandCategoryId?: number | null;
  onEdit: (category: Category) => void;
  onAddChild: (parent: Category) => void;
  onDelete: (category: Category) => void;
  onChildrenLoaded: (categories: Category[]) => void;
};

export function CategoryRow({
  category,
  depth,
  expandCategoryId,
  onEdit,
  onAddChild,
  onDelete,
  onChildrenLoaded,
}: CategoryRowProps) {
  const [expanded, setExpanded] = useState(false);
  const childrenQuery = useCategoryChildren(category.categoryId, expanded);
  const hasLoaded = childrenQuery.data !== undefined;
  const hasChildren = Boolean(childrenQuery.data?.length);

  useEffect(() => {
    if (childrenQuery.data) onChildrenLoaded(childrenQuery.data);
  }, [childrenQuery.data, onChildrenLoaded]);
  useEffect(() => {
    if (expandCategoryId === category.categoryId) {
      // Auto-expand the parent after creating a child.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setExpanded(true);
    }
  }, [category.categoryId, expandCategoryId]);

  return (
    <>
      <TableRow>
        <TableCell>
          <div
            className="flex min-w-0 items-center"
            style={{ paddingLeft: depth * 24 }}
          >
            <button
              type="button"
              aria-label={
                expanded
                  ? `Thu gọn ${category.categoryName}`
                  : `Mở rộng ${category.categoryName}`
              }
              onClick={() => setExpanded((value) => !value)}
              className={`mr-2 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-admin-muted hover:bg-admin-primary-soft ${hasLoaded && !hasChildren ? "cursor-default" : ""}`}
              disabled={hasLoaded && !hasChildren}
            >
              {childrenQuery.isLoading ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : hasLoaded && !hasChildren ? (
                <span className="text-lg leading-none">•</span>
              ) : (
                <ChevronRight
                  className={`h-4 w-4 transition-transform ${expanded ? "rotate-90" : ""}`}
                />
              )}
            </button>
            <span className="truncate font-medium">{category.categoryName}</span>
          </div>
        </TableCell>
        <TableCell width={150} hideBelow="md" className="text-xs text-admin-muted">
          {formatDateTime(category.createdAt)}
        </TableCell>
        <TableCell width={150} hideBelow="md" className="text-xs text-admin-muted">
          {formatDateTime(category.updatedAt)}
        </TableCell>
        <TableCell width={132} align="right">
          <div className="flex items-center justify-end gap-1">
            <TableIconButton
              label={`Sửa ${category.categoryName}`}
              title="Sửa"
              onClick={() => onEdit(category)}
            >
              <Pencil className="h-4 w-4" />
            </TableIconButton>
            <TableIconButton
              label={`Thêm danh mục con cho ${category.categoryName}`}
              title="Thêm danh mục con"
              onClick={() => onAddChild(category)}
            >
              <Plus className="h-4 w-4" />
            </TableIconButton>
            <TableIconButton
              label={`Xóa ${category.categoryName}`}
              title="Xóa"
              danger
              onClick={() => onDelete(category)}
            >
              <Trash2 className="h-4 w-4" />
            </TableIconButton>
          </div>
        </TableCell>
      </TableRow>
      {childrenQuery.isError && expanded && (
        <div
          className="ml-12 flex items-center gap-2 py-1 text-xs text-red-600"
          style={{ paddingLeft: depth * 24 }}
        >
          <span>Không thể tải danh mục con.</span>
          <button
            type="button"
            onClick={() => void childrenQuery.refetch()}
            className="inline-flex items-center gap-1 font-medium underline"
          >
            <RefreshCw className="h-3 w-3" />
            Thử lại
          </button>
        </div>
      )}
      {expanded &&
        childrenQuery.data?.map((child) => (
          <CategoryRow
            key={child.categoryId}
            category={child}
            depth={depth + 1}
            expandCategoryId={expandCategoryId}
            onEdit={onEdit}
            onAddChild={onAddChild}
            onDelete={onDelete}
            onChildrenLoaded={onChildrenLoaded}
          />
        ))}
    </>
  );
}
