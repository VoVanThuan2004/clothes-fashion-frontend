"use client";

import { Boxes, CirclePower, Images, Pencil, Trash2 } from "lucide-react";

import { TableIconButton } from "@/components/admin/table";
import { formatCurrency } from "@/lib/utils/format-currency";
import type { ProductVariantDetail } from "@/types/product-variant.type";

type ProductVariantTableProps = {
  variants: ProductVariantDetail[];
  togglingId?: number | null;
  onMedia: (variant: ProductVariantDetail) => void;
  onEdit: (variant: ProductVariantDetail) => void;
  onInventory: (variant: ProductVariantDetail) => void;
  onToggleStatus: (variant: ProductVariantDetail) => void;
  onDelete: (variant: ProductVariantDetail) => void;
};

function StatusBadge({ active }: { active: boolean }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"}`}><span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-gray-400"}`} />{active ? "Đang bán" : "Đã ẩn"}</span>;
}

export function ProductVariantTable({ variants, togglingId, onMedia, onEdit, onInventory, onToggleStatus, onDelete }: ProductVariantTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-admin-border">
      <table className="min-w-[1110px] w-full text-left text-sm">
        <thead className="bg-admin-primary-soft/50 text-xs font-semibold uppercase tracking-wide text-admin-muted">
          <tr><th className="px-4 py-3">Variant</th><th className="px-4 py-3">SKU</th><th className="px-4 py-3">Option values</th><th className="px-4 py-3 text-right">Giá gốc</th><th className="px-4 py-3 text-right">Giá bán</th><th className="px-4 py-3">Tồn kho</th><th className="px-4 py-3">Trạng thái</th><th className="px-4 py-3 text-right">Thao tác</th></tr>
        </thead>
        <tbody className="divide-y divide-admin-border">
          {variants.map((variant) => (
            <tr key={variant.productVariantId} className="align-middle text-admin-main">
              <td className="px-4 py-4"><p className="max-w-[220px] truncate font-medium" title={variant.variantName}>{variant.variantName}</p><p className="mt-1 text-xs text-admin-muted">#{variant.productVariantId}</p></td>
              <td className="px-4 py-4 text-xs text-admin-muted">{variant.sku || "—"}</td>
              <td className="px-4 py-4"><div className="flex max-w-[260px] flex-wrap gap-1.5">{variant.optionValues.length ? variant.optionValues.map((value) => <span key={value.optionValueId} className="inline-flex items-center gap-1 rounded-full bg-admin-primary-soft px-2.5 py-1 text-xs text-admin-main">{value.hexCode && <span className="h-2.5 w-2.5 rounded-full border border-admin-border" style={{ backgroundColor: value.hexCode }} />}{value.value}</span>) : <span className="text-xs text-admin-muted">Default</span>}</div></td>
              <td className="px-4 py-4 text-right text-xs text-admin-muted">{formatCurrency(variant.originalPrice)}</td>
              <td className="px-4 py-4 text-right font-medium">{formatCurrency(variant.sellingPrice)}</td>
              <td className="px-4 py-4"><button type="button" onClick={() => onInventory(variant)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 font-medium hover:bg-admin-primary-soft" title="Cập nhật tồn kho"><Boxes className="h-3.5 w-3.5 text-admin-muted" />{variant.inventoryQuantity}</button></td>
              <td className="px-4 py-4"><StatusBadge active={variant.active} /></td>
              <td className="px-4 py-4"><div className="flex justify-end gap-1"><TableIconButton label={`Quản lý media ${variant.variantName}`} title="Quản lý media" onClick={() => onMedia(variant)}><Images className="h-4 w-4" /></TableIconButton><TableIconButton label={`Sửa ${variant.variantName}`} title="Chỉnh sửa" onClick={() => onEdit(variant)}><Pencil className="h-4 w-4" /></TableIconButton><TableIconButton label={`${variant.active ? "Ẩn" : "Bật"} ${variant.variantName}`} title={variant.active ? "Ẩn variant" : "Bật variant"} disabled={togglingId === variant.productVariantId} onClick={() => onToggleStatus(variant)}><CirclePower className="h-4 w-4" /></TableIconButton><TableIconButton label={`Xóa ${variant.variantName}`} title="Xóa" danger onClick={() => onDelete(variant)}><Trash2 className="h-4 w-4" /></TableIconButton></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
