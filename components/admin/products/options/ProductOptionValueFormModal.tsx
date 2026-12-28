"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";
import type { ProductOptionValue, ProductOptionValueRequest } from "@/types/product-option.type";

type ProductOptionValueFormModalProps = { mode: "create" | "edit"; value: ProductOptionValue | null; open: boolean; submitting: boolean; error?: string; onClose: () => void; onSubmit: (payload: ProductOptionValueRequest) => Promise<void> };

export function ProductOptionValueFormModal({ mode, value, open, submitting, error, onClose, onSubmit }: ProductOptionValueFormModalProps) {
  const [text, setText] = useState("");
  const [hexCode, setHexCode] = useState("");
  const [position, setPosition] = useState("0");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(value?.value ?? "");
    setHexCode(value?.hexCode ?? "");
    setPosition(String(value?.position ?? 0));
    setFormError("");
  }, [open, value]);

  if (!open) return null;
  const positionNumber = Number(position);
  const validHex = hexCode === "" || /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hexCode);
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim()) return setFormError("Value không được để trống.");
    if (text.trim().length > 100) return setFormError("Value tối đa 100 ký tự.");
    if (!Number.isInteger(positionNumber) || positionNumber < 0) return setFormError("Position phải là số nguyên không âm.");
    if (!validHex) return setFormError("Hex code phải có dạng #RGB hoặc #RRGGBB.");
    await onSubmit({ value: text.trim(), hexCode: hexCode || null, position: positionNumber });
  };

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="value-form-title" className="w-full max-w-md rounded-2xl bg-admin-card p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 id="value-form-title" className="font-display text-lg font-semibold text-admin-main">{mode === "create" ? "Thêm option value" : "Chỉnh sửa option value"}</h2><p className="mt-1 text-sm text-admin-muted">Cập nhật giá trị và thứ tự hiển thị.</p></div><button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button></div><form onSubmit={handleSubmit} className="mt-5 space-y-4"><label className="block text-sm font-medium text-admin-main">Value<input value={text} onChange={(event) => setText(event.target.value)} maxLength={100} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label><label className="block text-sm font-medium text-admin-main">Hex code<input value={hexCode} onChange={(event) => setHexCode(event.target.value)} placeholder="#000000" disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label><label className="block text-sm font-medium text-admin-main">Position<input type="number" min={0} step={1} value={position} onChange={(event) => setPosition(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label>{(formError || error) && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError || error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}Lưu thay đổi</button></div></form></section></div>;
}
