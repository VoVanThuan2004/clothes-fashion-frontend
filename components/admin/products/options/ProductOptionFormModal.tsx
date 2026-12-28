"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Plus, Trash2, X } from "lucide-react";
import type { ProductOption, ProductOptionRequest, ProductOptionUpdateRequest } from "@/types/product-option.type";

type DraftValue = { value: string; hexCode: string; position: string };
type ProductOptionFormModalProps = { mode: "create" | "edit"; option: ProductOption | null; open: boolean; submitting: boolean; error?: string; onClose: () => void; onSubmit: (payload: ProductOptionRequest | ProductOptionUpdateRequest) => Promise<void> };

const emptyValue = (position = 0): DraftValue => ({ value: "", hexCode: "", position: String(position) });

export function ProductOptionFormModal({ mode, option, open, submitting, error, onClose, onSubmit }: ProductOptionFormModalProps) {
  const [name, setName] = useState("");
  const [position, setPosition] = useState("0");
  const [values, setValues] = useState<DraftValue[]>([]);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(option?.name ?? "");
    setPosition(String(option?.position ?? 0));
    setValues(mode === "create" ? [] : []);
    setFormError("");
  }, [mode, open, option]);

  if (!open) return null;

  const positionNumber = Number(position);
  const positionInvalid = position.trim() === "" || !Number.isInteger(positionNumber) || positionNumber < 0;
  const validHex = (value: string) => value === "" || /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);

  const updateValue = (index: number, patch: Partial<DraftValue>) => setValues((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return setFormError("Tên option không được để trống.");
    if (trimmedName.length > 100) return setFormError("Tên option tối đa 100 ký tự.");
    if (positionInvalid) return setFormError("Position phải là số nguyên không âm.");
    if (values.some((item) => !item.value.trim() || item.value.trim().length > 100 || !validHex(item.hexCode) || !Number.isInteger(Number(item.position)) || Number(item.position) < 0)) return setFormError("Kiểm tra lại các option value.");

    if (mode === "edit") {
      await onSubmit({ name: trimmedName, position: positionNumber });
    } else {
      await onSubmit({ name: trimmedName, position: positionNumber, values: values.map((item) => ({ value: item.value.trim(), hexCode: item.hexCode || null, position: Number(item.position) })) });
    }
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="option-form-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-admin-card p-6 shadow-xl">
      <div className="flex items-start justify-between gap-4"><div><h2 id="option-form-title" className="font-display text-lg font-semibold text-admin-main">{mode === "create" ? "Thêm option" : "Chỉnh sửa option"}</h2><p className="mt-1 text-sm text-admin-muted">{mode === "create" ? "Tạo option và các value ban đầu." : "Cập nhật tên và thứ tự hiển thị."}</p></div><button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button></div>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4"><label className="block text-sm font-medium text-admin-main">Tên option<input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" placeholder="Ví dụ: Color, Size" /></label><label className="block text-sm font-medium text-admin-main">Position<input type="number" min={0} step={1} value={position} onChange={(event) => setPosition(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label>
        {mode === "create" && <div className="rounded-xl border border-admin-border p-4"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-medium text-admin-main">Values ban đầu</p><button type="button" onClick={() => setValues((current) => [...current, emptyValue(current.length)])} className="inline-flex items-center gap-1 text-xs font-medium text-admin-primary"><Plus className="h-3.5 w-3.5" />Thêm value</button></div>{values.length === 0 ? <p className="text-xs text-admin-muted">Có thể thêm value sau khi tạo option.</p> : <div className="space-y-3">{values.map((item, index) => <div key={index} className="grid grid-cols-[1fr_92px_32px] gap-2"><input value={item.value} onChange={(event) => updateValue(index, { value: event.target.value })} maxLength={100} placeholder="Tên value" className="rounded-lg border border-admin-border px-3 py-2 text-sm" /><input value={item.hexCode} onChange={(event) => updateValue(index, { hexCode: event.target.value })} placeholder="#000" className="rounded-lg border border-admin-border px-3 py-2 text-sm" /><button type="button" aria-label="Xóa dòng value" onClick={() => setValues((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="grid place-items-center rounded-lg text-admin-danger hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div>)}</div>}</div>}
        {(formError || error) && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError || error}</p>}<div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Hủy</button><button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}{mode === "create" ? "Tạo option" : "Lưu thay đổi"}</button></div>
      </form>
    </section></div>
  );
}
