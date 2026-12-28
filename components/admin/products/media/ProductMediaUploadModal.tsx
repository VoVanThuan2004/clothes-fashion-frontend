"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";

type ProductMediaUploadModalProps = {
  open: boolean;
  submitting: boolean;
  error?: string;
  onClose: () => void;
  onSubmit: (file: File, altText: string) => Promise<void>;
};

export function ProductMediaUploadModal({ open, submitting, error, onClose, onSubmit }: ProductMediaUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [altText, setAltText] = useState("");
  const [fileError, setFileError] = useState("");
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFile(null);
    setPreview(null);
    setAltText("");
    setFileError("");
  }, [open]);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  if (!open) return null;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      setFileError("Vui lòng chọn tệp ảnh.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setFileError("Ảnh không được vượt quá 10MB.");
      return;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const objectUrl = URL.createObjectURL(selected);
    objectUrlRef.current = objectUrl;
    setFile(selected);
    setPreview(objectUrl);
    setFileError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || submitting || altText.length > 500) return;
    await onSubmit(file, altText.trim());
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4" role="presentation">
      <section role="dialog" aria-modal="true" aria-labelledby="upload-media-title" className="w-full max-w-lg rounded-2xl bg-admin-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div><h2 id="upload-media-title" className="font-display text-lg font-semibold text-admin-main">Upload ảnh sản phẩm</h2><p className="mt-1 text-sm text-admin-muted">Mỗi lần chỉ upload một ảnh định dạng IMAGE.</p></div>
          <button type="button" aria-label="Đóng dialog" onClick={onClose} disabled={submitting} className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block cursor-pointer rounded-xl border border-dashed border-admin-border p-4 text-center hover:border-admin-primary">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Preview ảnh upload" className="mx-auto max-h-56 rounded-xl object-contain" />
            ) : (
              <span className="flex flex-col items-center gap-2 py-8 text-admin-muted"><ImagePlus className="h-8 w-8" /><span className="text-sm">Chọn ảnh sản phẩm</span></span>
            )}
            <input type="file" accept="image/*" onChange={handleFileChange} disabled={submitting} className="sr-only" />
          </label>
          {fileError && <p className="text-sm text-red-600">{fileError}</p>}
          <label className="block text-sm font-medium text-admin-main">Alt text<input value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={500} disabled={submitting} className="mt-2 w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30" placeholder="Mô tả ngắn cho ảnh" /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-3"><button type="button" onClick={onClose} disabled={submitting} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main disabled:opacity-50">Hủy</button><button type="submit" disabled={!file || submitting || altText.length > 500} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}Upload ảnh</button></div>
        </form>
      </section>
    </div>
  );
}
