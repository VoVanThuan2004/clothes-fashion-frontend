"use client";

import { Fragment } from "react";
import { TableCell } from "./TableCell";
import { TableEmptyState } from "./TableEmptyState";
import { TableErrorState } from "./TableErrorState";
import { TableHeader } from "./TableHeader";
import { TablePagination } from "./TablePagination";
import { TableRow } from "./TableRow";
import { TableSkeleton } from "./TableSkeleton";
import type { AdminTableProps } from "./types";

export function AdminTable<T>({
  columns,
  data,
  getRowId,
  loading,
  skeletonRows = 5,
  error,
  errorMessage,
  onRetry,
  emptyState,
  sort,
  pagination,
  renderRow,
  rowClassName,
  minWidth = 620,
  className,
}: AdminTableProps<T>) {
  if (loading) {
    return (
      <div className="pt-5">
        <TableSkeleton rows={skeletonRows} />
      </div>
    );
  }

  if (error) {
    return <TableErrorState message={errorMessage} onRetry={onRetry} />;
  }

  if (!data.length) {
    return (
      emptyState ?? (
        <TableEmptyState title="Chưa có dữ liệu" description="Dữ liệu sẽ hiển thị tại đây." />
      )
    );
  }

  const startIndex = pagination ? (pagination.page - 1) * pagination.pageSize : 0;
  const pageCount = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;

  return (
    <div className={className}>
      <div className="overflow-x-auto">
        <div style={{ minWidth }}>
          <TableHeader columns={columns} sort={sort} />
          {data.map((row, index) =>
            renderRow ? (
              <Fragment key={getRowId(row, index)}>
                {renderRow(row, index)}
              </Fragment>
            ) : (
              <TableRow key={getRowId(row, index)} className={rowClassName?.(row, index)}>
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    width={column.width}
                    align={column.align}
                    hideBelow={column.hideBelow}
                    className={column.className}
                  >
                    {column.cell?.(row, startIndex + index)}
                  </TableCell>
                ))}
              </TableRow>
            ),
          )}
        </div>
      </div>
      {pagination && (
        <div className="mt-5">
          <TablePagination
            page={pagination.page}
            pageCount={pageCount}
            onChange={pagination.onPageChange}
          />
        </div>
      )}
    </div>
  );
}
