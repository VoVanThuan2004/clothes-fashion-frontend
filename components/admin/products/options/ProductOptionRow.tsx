"use client";

import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import type { ProductOption } from "@/types/product-option.type";
import { TableIconButton } from "@/components/admin/table";
import { ProductOptionValuesPanel } from "./ProductOptionValuesPanel";

type ProductOptionRowProps = {
  option: ProductOption;
  expanded: boolean;
  onToggle: () => void;
  onEdit: (option: ProductOption) => void;
  onDelete: (option: ProductOption) => void;
  onAddValue: (option: ProductOption) => void;
  onEditValue: (option: ProductOption, value: ProductOption["values"][number]) => void;
  onDeleteValue: (option: ProductOption, value: ProductOption["values"][number]) => void;
};

export function ProductOptionRow({ option, expanded, onToggle, onEdit, onDelete, onAddValue, onEditValue, onDeleteValue }: ProductOptionRowProps) {
  return (
    <article className="overflow-hidden rounded-xl border border-admin-border bg-admin-card">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
        <button type="button" onClick={onToggle} aria-expanded={expanded} className="flex min-w-0 flex-1 items-center gap-3 text-left"><ChevronDown className={`h-5 w-5 shrink-0 text-admin-muted transition-transform ${expanded ? "rotate-180" : ""}`} /><span className="min-w-0"><span className="block truncate text-sm font-semibold text-admin-main">{option.name}</span><span className="mt-0.5 block text-xs text-admin-muted">Vị trí {option.position} · {option.values.length} value{option.values.length === 1 ? "" : "s"}</span></span></button>
        <div className="flex shrink-0 items-center gap-1"><TableIconButton label={`Sửa option ${option.name}`} title="Chỉnh sửa" onClick={() => onEdit(option)}><Pencil className="h-4 w-4" /></TableIconButton><TableIconButton label={`Xóa option ${option.name}`} title="Xóa" danger onClick={() => onDelete(option)}><Trash2 className="h-4 w-4" /></TableIconButton></div>
      </div>
      {expanded && <ProductOptionValuesPanel option={option} onAdd={onAddValue} onEdit={onEditValue} onDelete={onDeleteValue} />}
    </article>
  );
}
