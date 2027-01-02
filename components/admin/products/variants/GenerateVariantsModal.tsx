"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";

import type { ProductOption } from "@/types/product-option.type";
import type { GenerateVariantsRequest } from "@/types/product-variant.type";

type GenerateVariantsModalProps = { options: ProductOption[]; open: boolean; submitting: boolean; error?: string; onClose: () => void; onSubmit: (payload: GenerateVariantsRequest) => Promise<void> };

export function GenerateVariantsModal({ options, open, submitting, error, onClose, onSubmit }: GenerateVariantsModalProps) {
  const [originalPrice, setOriginalPrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [inventoryQuantity, setInventoryQuantity] = useState("0");
  const [formError, setFormError] = useState("");
  const combinations = useMemo(() => options.reduce((total, option) => total * Math.max(option.values.length, 1), 1), [options]);
  const hasEmptyOption = options.some((option) => option.values.length === 0);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOriginalPrice(""); setSellingPrice(""); setInventoryQuantity("0"); setFormError("");
  }, [open]);
  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const original = Number(originalPrice); const selling = Number(sellingPrice); const inventory = Number(inventoryQuantity);
    if (!Number.isFinite(original) || original < 0) return setFormError("Giá gốc phải là số không âm.");
    if (!Number.isFinite(selling) || selling < 0 || original >= selling) return setFormError("Giá bán phải lớn hơn giá gốc.");
    if (!Number.isInteger(inventory) || inventory < 0) return setFormError("Tồn kho phải là số nguyên không âm.");
    if (hasEmptyOption) return setFormError("Mỗi option phải có ít nhất một value.");
    await onSubmit({ originalPrice: original, sellingPrice: selling, inventoryQuantity: inventory });
  };

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="generate-variants-title" className="w-full max-w-lg rounded-2xl bg-admin-card p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 id="generate-variants-title" className="font-display text-lg font-semibold text-admin-main">Generate variants</h2><p className="mt-1 text-sm text-admin-muted">Tạo toàn bộ tổ hợp từ các option hiện có.</p></div><button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button></div><div className={`mt-5 rounded-xl px-4 py-3 text-sm ${hasEmptyOption ? "bg-red-50 text-red-700" : "bg-admin-primary-soft text-admin-main"}`}>{hasEmptyOption ? "Không thể generate vì có option chưa có value." : <>Dự kiến tạo <strong>{combinations}</strong> variant mới. Variant đã tồn tại sẽ được bỏ qua.</>}</div><form onSubmit={handleSubmit} className="mt-5 space-y-4"><div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-admin-main">Giá gốc<input type="number" min={0} step="any" value={originalPrice} onChange={(event) => setOriginalPrice(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label><label className="block text-sm font-medium text-admin-main">Giá bán<input type="number" min={0} step="any" value={sellingPrice} onChange={(event) => setSellingPrice(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label></div><label className="block text-sm font-medium text-admin-main">Tồn kho mặc định<input type="number" min={0} step={1} value={inventoryQuantity} onChange={(event) => setInventoryQuantity(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label><p className="text-xs text-admin-muted">SKU của các variant được generate sẽ để trống theo quy định API.</p>{(formError || error) && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError || error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting || hasEmptyOption} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}Generate</button></div></form></section></div>;
}
