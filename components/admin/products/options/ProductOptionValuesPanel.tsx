"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ProductOption } from "@/types/product-option.type";
import { TableIconButton } from "@/components/admin/table";

type ProductOptionValuesPanelProps = {
  option: ProductOption;
  onAdd: (option: ProductOption) => void;
  onEdit: (option: ProductOption, value: ProductOption["values"][number]) => void;
  onDelete: (option: ProductOption, value: ProductOption["values"][number]) => void;
};

export function ProductOptionValuesPanel({ option, onAdd, onEdit, onDelete }: ProductOptionValuesPanelProps) {
  const values = [...option.values].sort((left, right) => left.position - right.position);

  return (
    <div className="border-t border-admin-border bg-admin-page px-4 py-4 sm:px-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-admin-main">Option values</p>
        <button type="button" onClick={() => onAdd(option)} className="inline-flex items-center gap-1.5 rounded-lg bg-admin-primary px-3 py-2 text-xs font-medium text-white hover:bg-admin-primary/90"><Plus className="h-3.5 w-3.5" />Thêm value</button>
      </div>
      {values.length === 0 ? (
        <p className="rounded-xl border border-dashed border-admin-border bg-admin-card px-4 py-6 text-center text-sm text-admin-muted">Option này chưa có value.</p>
      ) : (
        <div className="divide-y divide-admin-border rounded-xl border border-admin-border bg-admin-card">
          {values.map((value) => (
            <div key={value.optionValueId} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-5 w-5 shrink-0 rounded-full border border-admin-border" style={{ backgroundColor: value.hexCode || "transparent" }} aria-hidden="true" />
                <div className="min-w-0"><p className="truncate text-sm font-medium text-admin-main">{value.value}</p><p className="text-xs text-admin-muted">Vị trí {value.position}{value.hexCode ? ` · ${value.hexCode}` : ""}</p></div>
              </div>
              <div className="flex shrink-0 items-center gap-1"><TableIconButton label={`Sửa value ${value.value}`} title="Chỉnh sửa" onClick={() => onEdit(option, value)}><Pencil className="h-4 w-4" /></TableIconButton><TableIconButton label={`Xóa value ${value.value}`} title="Xóa" danger onClick={() => onDelete(option, value)}><Trash2 className="h-4 w-4" /></TableIconButton></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
