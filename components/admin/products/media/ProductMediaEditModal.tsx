"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";
import type { ProductMedia, ProductMediaUpdateRequest } from "@/types/product-media.type";

type ProductMediaEditModalProps = {
  media: ProductMedia | null;
  submitting: boolean;
  error?: string;
  onClose: () => void;
  onSubmit: (payload: ProductMediaUpdateRequest) => Promise<void>;
};

export function ProductMediaEditModal({ media, submitting, error, onClose, onSubmit }: ProductMediaEditModalProps) {
  const [altText, setAltText] = useState("");
  const [position, setPosition] = useState("0");
  const [isFeatured, setIsFeatured] = useState(false);

  useEffect(() => {
    if (!media) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAltText(media.altText ?? "");
    setPosition(String(media.position));
    setIsFeatured(media.featured);
  }, [media]);

  if (!media) return null;

  const parsedPosition = Number(position);
  const positionInvalid = position.trim() === "" || !Number.isInteger(parsedPosition) || parsedPosition < 0;
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (positionInvalid || submitting || altText.length > 500) return;
    await onSubmit({ altText: altText.trim(), position: parsedPosition, isFeatured });
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="edit-media-title" className="w-full max-w-md rounded-2xl bg-admin-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4"><div><h2 id="edit-media-title" className="font-display text-lg font-semibold text-admin-main">Chỉnh sửa media</h2><p className="mt-1 text-sm text-admin-muted">Cập nhật thông tin hiển thị của ảnh.</p></div><button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button></div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-admin-main">Alt text<input value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={500} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" /></label>
          <label className="block text-sm font-medium text-admin-main">Vị trí<input type="number" min={0} step={1} value={position} onChange={(event) => setPosition(event.target.value)} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" />{positionInvalid && <span className="mt-1 block text-xs text-red-600">Vị trí phải là số nguyên không âm.</span>}</label>
          <label className="flex items-center gap-3 rounded-xl bg-admin-primary-soft px-4 py-3 text-sm font-medium text-admin-main"><input type="checkbox" checked={isFeatured} onChange={(event) => setIsFeatured(event.target.checked)} disabled={submitting} className="h-4 w-4 accent-admin-primary" />Đặt làm ảnh đại diện</label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main disabled:opacity-50">Hủy</button><button type="submit" disabled={positionInvalid || submitting || altText.length > 500} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}Lưu thay đổi</button></div>
        </form>
      </section>
    </div>
  );
}
