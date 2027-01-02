"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";

import type { ProductOption } from "@/types/product-option.type";
import type { ProductVariantCreateRequest, ProductVariantDetail, ProductVariantUpdateRequest } from "@/types/product-variant.type";

type ProductVariantFormModalProps = { mode: "create" | "edit"; variant: ProductVariantDetail | null; options: ProductOption[]; open: boolean; submitting: boolean; error?: string; onClose: () => void; onSubmit: (payload: ProductVariantCreateRequest | ProductVariantUpdateRequest) => Promise<void> };

export function ProductVariantFormModal({ mode, variant, options, open, submitting, error, onClose, onSubmit }: ProductVariantFormModalProps) {
  const [sku, setSku] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [inventoryQuantity, setInventoryQuantity] = useState("0");
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSku(variant?.sku ?? "");
    setOriginalPrice(String(variant?.originalPrice ?? ""));
    setSellingPrice(String(variant?.sellingPrice ?? ""));
    setInventoryQuantity(String(variant?.inventoryQuantity ?? 0));
    setSelected(Object.fromEntries(options.map((option) => {
      const selectedValue = variant?.optionValues.find((value) =>
        option.values.some((optionValue) => optionValue.optionValueId === value.optionValueId),
      );
      return [option.optionId, selectedValue ? String(selectedValue.optionValueId) : ""];
    })));
    setFormError("");
  }, [open, options, variant]);

  if (!open) return null;
  const original = Number(originalPrice);
  const selling = Number(sellingPrice);
  const inventory = Number(inventoryQuantity);
  const selectedIds = options.map((option) => Number(selected[option.optionId])).filter(Number.isInteger);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sku.trim().length > 100) return setFormError("SKU tối đa 100 ký tự.");
    if (!Number.isFinite(original) || original < 0) return setFormError("Giá gốc phải là số không âm.");
    if (!Number.isFinite(selling) || selling < 0 || original >= selling) return setFormError("Giá bán phải lớn hơn giá gốc.");
    if (mode === "create" && (!Number.isInteger(inventory) || inventory < 0)) return setFormError("Tồn kho phải là số nguyên không âm.");
    if (options.some((option) => !selected[option.optionId])) return setFormError("Vui lòng chọn một value cho mỗi option.");
    const base = { sku: sku.trim() || undefined, originalPrice: original, sellingPrice: selling, optionValueIds: selectedIds };
    await onSubmit(mode === "create" ? { ...base, inventoryQuantity: inventory } : base);
  };

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="variant-form-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-admin-card p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 id="variant-form-title" className="font-display text-lg font-semibold text-admin-main">{mode === "create" ? "Tạo variant" : "Chỉnh sửa variant"}</h2><p className="mt-1 text-sm text-admin-muted">{mode === "create" ? "Tạo một tổ hợp option cho sản phẩm." : "Cập nhật SKU, giá và option values."}</p></div><button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button></div><form onSubmit={handleSubmit} className="mt-5 space-y-4"><label className="block text-sm font-medium text-admin-main">SKU<input value={sku} onChange={(event) => setSku(event.target.value)} maxLength={100} disabled={submitting} placeholder="Không bắt buộc" className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label><div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-admin-main">Giá gốc<input type="number" min={0} step="any" value={originalPrice} onChange={(event) => setOriginalPrice(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label><label className="block text-sm font-medium text-admin-main">Giá bán<input type="number" min={0} step="any" value={sellingPrice} onChange={(event) => setSellingPrice(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label></div>{mode === "create" && <label className="block text-sm font-medium text-admin-main">Tồn kho ban đầu<input type="number" min={0} step={1} value={inventoryQuantity} onChange={(event) => setInventoryQuantity(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label>}<div className="space-y-3">{options.length ? options.map((option) => <label key={option.optionId} className="block text-sm font-medium text-admin-main">{option.name}<select value={selected[option.optionId] ?? ""} onChange={(event) => setSelected((current) => ({ ...current, [option.optionId]: event.target.value }))} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30"><option value="">Chọn value</option>{option.values.map((value) => <option key={value.optionValueId} value={value.optionValueId}>{value.value}</option>)}</select></label>) : <p className="rounded-xl bg-admin-primary-soft px-3 py-2 text-sm text-admin-muted">Sản phẩm chưa có option, variant sẽ là variant mặc định.</p>}</div>{(formError || error) && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError || error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}{mode === "create" ? "Tạo variant" : "Lưu thay đổi"}</button></div></form></section></div>;
}
