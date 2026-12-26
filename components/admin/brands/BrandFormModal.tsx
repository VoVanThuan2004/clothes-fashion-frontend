"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import type { Brand, BrandRequest } from "@/lib/api/types";

type BrandFormModalProps = { open: boolean; mode: "create" | "edit"; brand?: Brand; submitting: boolean; onClose: () => void; onSubmit: (payload: BrandRequest) => Promise<void> };

export function BrandFormModal({ open, mode, brand, submitting, onClose, onSubmit }: BrandFormModalProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    // Reset the form when switching between create and edit contexts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(brand?.brandName ?? "");
    setError("");
  }, [brand, open]);

  if (!open) return null;
  const trimmedName = name.trim();
  const isUnchanged = mode === "edit" && trimmedName === brand?.brandName;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedName) return setError("Tên thương hiệu không được để trống");
    if (trimmedName.length > 50) return setError("Tên thương hiệu tối đa 50 ký tự");
    if (isUnchanged) return;
    setError("");
    await onSubmit({ brandName: trimmedName });
  };

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="brand-form-title" className="w-full max-w-lg rounded-2xl bg-admin-card p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 id="brand-form-title" className="font-display text-xl font-semibold text-admin-main">{mode === "edit" ? "Chỉnh sửa thương hiệu" : "Thêm thương hiệu"}</h2><p className="mt-1 text-sm text-admin-muted">Nhập tên thương hiệu để hiển thị trong hệ thống.</p></div><button type="button" aria-label="Đóng modal" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft"><X className="h-5 w-5" /></button></div><form onSubmit={submit} className="mt-6"><div><div className="mb-2 flex items-center justify-between"><label htmlFor="brand-name" className="text-sm font-medium text-admin-main">Tên thương hiệu</label><span className="text-xs text-admin-muted">{name.length}/50</span></div><input id="brand-name" value={name} maxLength={50} autoFocus onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm text-admin-main outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" placeholder="Ví dụ: Nike" />{error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}</div><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting || isUnchanged} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}{mode === "edit" ? "Lưu thay đổi" : "Tạo thương hiệu"}</button></div></form></section></div>;
}
