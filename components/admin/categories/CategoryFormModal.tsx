"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import type { Category, CategoryRequest, CategoryUpdate } from "@/lib/api/types";

type CategoryFormModalProps = { open: boolean; mode: "create" | "edit"; category?: Category; parent?: Category; availableCategories: Category[]; submitting: boolean; onClose: () => void; onSubmit: (payload: CategoryRequest | CategoryUpdate) => Promise<void> };

function getDepth(category: Category, categories: Category[]) {
  let depth = 0;
  let parentId = category.parentId;
  while (parentId !== null && depth < categories.length) {
    const parent = categories.find((item) => item.categoryId === parentId);
    if (!parent) break;
    parentId = parent.parentId;
    depth += 1;
  }
  return depth;
}

export function CategoryFormModal({ open, mode, category, parent, availableCategories, submitting, onClose, onSubmit }: CategoryFormModalProps) {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    // Reset form state whenever a new create/edit context is opened.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(category?.categoryName ?? "");
    setParentId(parent?.categoryId ?? category?.parentId ?? null);
    setError("");
  }, [category, open, parent]);

  const excludedIds = useMemo(() => {
    if (!category) return new Set<number>();
    const excluded = new Set<number>([category.categoryId]);
    let changed = true;
    while (changed) {
      changed = false;
      availableCategories.forEach((item) => {
        if (item.parentId !== null && excluded.has(item.parentId) && !excluded.has(item.categoryId)) {
          excluded.add(item.categoryId);
          changed = true;
        }
      });
    }
    return excluded;
  }, [availableCategories, category]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return setError("Vui lòng nhập tên danh mục.");
    if (trimmedName.length > 100) return setError("Tên danh mục không được vượt quá 100 ký tự.");
    setError("");
    await onSubmit({ categoryName: trimmedName, parentId });
  };

  return <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !submitting) onClose(); }}><section role="dialog" aria-modal="true" aria-labelledby="category-form-title" className="w-full max-w-lg rounded-2xl bg-admin-card p-6 shadow-xl"><div className="flex items-start justify-between gap-4"><div><h2 id="category-form-title" className="font-display text-xl font-semibold text-admin-main">{mode === "edit" ? "Chỉnh sửa danh mục" : "Thêm danh mục"}</h2><p className="mt-1 text-sm text-admin-muted">Thiết lập tên và cấu trúc danh mục sản phẩm.</p></div><button type="button" aria-label="Đóng modal" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft"><X className="h-5 w-5" /></button></div><form onSubmit={handleSubmit} className="mt-6 space-y-5"><div><label htmlFor="category-name" className="mb-2 block text-sm font-medium text-admin-main">Tên danh mục</label><input id="category-name" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} className="w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm text-admin-main outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" placeholder="Ví dụ: Áo thun" autoFocus /></div><div><label htmlFor="category-parent" className="mb-2 block text-sm font-medium text-admin-main">Danh mục cha</label><select id="category-parent" value={parentId ?? "root"} disabled={Boolean(parent) || submitting} onChange={(event) => setParentId(event.target.value === "root" ? null : Number(event.target.value))} className="w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm text-admin-main outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30"><option value="root">— Không có (danh mục gốc) —</option>{availableCategories.filter((item) => !excludedIds.has(item.categoryId)).map((item) => <option key={item.categoryId} value={item.categoryId}>{"— ".repeat(getDepth(item, availableCategories) + 1)}{item.categoryName}</option>)}</select>{parent && <p className="mt-2 text-xs text-admin-muted">Danh mục con của: {parent.categoryName}</p>}</div>{error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}{mode === "edit" ? "Lưu thay đổi" : "Tạo danh mục"}</button></div></form></section></div>;
}
