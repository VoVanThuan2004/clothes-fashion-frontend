import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { TableCell } from "./TableCell";
import type { AdminTableColumn, AdminTableSort } from "./types";

function SortIcon({
  active,
  direction,
}: {
  active: boolean;
  direction: "asc" | "desc";
}) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />;
  return direction === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5" />
  );
}

type TableHeaderProps<T> = {
  columns: AdminTableColumn<T>[];
  sort?: AdminTableSort;
};

export function TableHeader<T>({ columns, sort }: TableHeaderProps<T>) {
  return (
    <div className="flex items-center gap-2 border-b border-admin-border px-3 pb-3 text-xs font-medium text-admin-muted sm:gap-3">
      {columns.map((column) => {
        const sortKey = column.sortKey ?? column.key;
        return (
          <TableCell
            key={column.key}
            width={column.width}
            align={column.align}
            hideBelow={column.hideBelow}
            className={column.headerClassName}
          >
            {column.sortable && sort ? (
              <button
                type="button"
                onClick={() => sort.onSort(sortKey)}
                className="inline-flex items-center gap-1 text-left hover:text-admin-main"
              >
                {column.header}
                <SortIcon active={sort.key === sortKey} direction={sort.direction} />
              </button>
            ) : (
              column.header
            )}
          </TableCell>
        );
      })}
    </div>
  );
}
