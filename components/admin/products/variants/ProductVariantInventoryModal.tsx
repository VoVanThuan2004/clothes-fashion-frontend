"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";

import type { ProductVariantDetail, UpdateInventoryRequest } from "@/types/product-variant.type";

type ProductVariantInventoryModalProps = { variant: ProductVariantDetail | null; open: boolean; submitting: boolean; error?: string; onClose: () => void; onSubmit: (payload: UpdateInventoryRequest) => Promise<void> };

export function ProductVariantInventoryModal({ variant, open, submitting, error, onClose, onSubmit }: ProductVariantInventoryModalProps) {
  const [quantity, setQuantity] = useState("0");
  const [formError, setFormError] = useState("");
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuantity(String(variant?.inventoryQuantity ?? 0)); setFormError("");
  }, [open, variant]);
  if (!open || !variant) return null;
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const value = Number(quantity); if (!Number.isInteger(value) || value < 0) return setFormError("Tồn kho phải là số nguyên không âm."); await onSubmit({ quantity: value }); };
  return <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="inventory-title" className="w-full max-w-md rounded-2xl bg-admin-card p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 id="inventory-title" className="font-display text-lg font-semibold text-admin-main">Cập nhật tồn kho</h2><p className="mt-1 truncate text-sm text-admin-muted">{variant.variantName}</p></div><button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button></div><form onSubmit={handleSubmit} className="mt-5 space-y-4"><label className="block text-sm font-medium text-admin-main">Số lượng<input type="number" min={0} step={1} value={quantity} onChange={(event) => setQuantity(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label>{(formError || error) && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError || error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}Lưu tồn kho</button></div></form></section></div>;
}
