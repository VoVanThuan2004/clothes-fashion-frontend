"use client";

import Link from "next/link";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import type { Brand, Product, ProductRequest } from "@/lib/api/types";
import type { CategoryOption } from "@/lib/utils/category-options";
import { ProductThumbnail } from "./ProductThumbnail";

type ProductFormModalProps = {
  open: boolean;
  mode: "create" | "edit";
  product?: Product;
  categories: CategoryOption[];
  brands: Brand[];
  optionsLoading?: boolean;
  optionsError?: string;
  submitting: boolean;
  serverError?: string;
  onClose: () => void;
  onSubmit: (payload: ProductRequest, image: File | null) => Promise<void>;
};

const inputClass =
  "w-full rounded-xl border border-admin-border bg-white px-4 py-3 text-sm text-admin-main outline-none focus:border-admin-primary focus:ring-2 focus:ring-admin-primary/30 disabled:cursor-not-allowed disabled:opacity-60";
const labelClass = "mb-2 block text-sm font-medium text-admin-main";

export function ProductFormModal({
  open,
  mode,
  product,
  categories,
  brands,
  optionsLoading,
  optionsError,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState("");
  const [fileError, setFileError] = useState("");
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    // Reset form state whenever a new create/edit context is opened.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(product?.name ?? "");
    setDescription(product?.description ?? "");
    setCategoryId(product?.categoryId ? String(product.categoryId) : "");
    setBrandId(product?.brandId ? String(product.brandId) : "");
    setImageFile(null);
    setPreview(product?.imagePath ?? null);
    setFieldError("");
    setFileError("");
  }, [open, product]);

  if (!open) return null;

  const optionsEmpty =
    !optionsLoading &&
    !optionsError &&
    (categories.length === 0 || brands.length === 0);
  const selectDisabled =
    submitting || optionsLoading || optionsEmpty || Boolean(optionsError);
  const submitDisabled = selectDisabled;

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFileError("Vui lòng chọn tệp ảnh.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError("Ảnh không được vượt quá 10MB.");
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setImageFile(file);
    setPreview(url);
    setFileError("");
  };

  const removeImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    setImageFile(null);
    setPreview(product?.imagePath ?? null);
    setFileError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitDisabled) return;

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < 2) {
      return setFieldError("Tên sản phẩm phải có ít nhất 2 ký tự.");
    }

    if (trimmedName.length > 200) {
      return setFieldError("Tên sản phẩm tối đa 200 ký tự.");
    }

    if (trimmedDescription.length > 5000) {
      return setFieldError("Mô tả tối đa 5000 ký tự.");
    }

    if (!categoryId) return setFieldError("Vui lòng chọn danh mục.");
    if (!brandId) return setFieldError("Vui lòng chọn thương hiệu.");
    if (mode === "create" && !imageFile) {
      return setFileError("Vui lòng chọn ảnh sản phẩm.");
    }

    setFieldError("");
    setFileError("");

    await onSubmit(
      {
        name: trimmedName,
        description: trimmedDescription || null,
        categoryId: Number(categoryId),
        brandId: Number(brandId),
      },
      imageFile,
    );
  };

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-admin-card p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="product-form-title"
              className="font-display text-xl font-semibold text-admin-main"
            >
              {mode === "edit" ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}
            </h2>
            <p className="mt-1 text-sm text-admin-muted">
              {mode === "edit"
                ? "Cập nhật thông tin sản phẩm gốc."
                : "Tạo sản phẩm gốc; sản phẩm mới mặc định ở trạng thái ẩn."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng modal"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {serverError && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {serverError}
          </p>
        )}

        {optionsError && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {optionsError}
          </p>
        )}

        {optionsEmpty && (
          <div className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Cần có ít nhất một danh mục và một thương hiệu.{" "}
            {categories.length === 0 && (
              <Link
                href="/admin/categories"
                className="font-medium underline"
              >
                Tạo danh mục
              </Link>
            )}
            {categories.length === 0 && brands.length === 0 && " / "}
            {brands.length === 0 && (
              <Link href="/admin/brands" className="font-medium underline">
                Tạo thương hiệu
              </Link>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="product-name"
                className="text-sm font-medium text-admin-main"
              >
                Tên sản phẩm
              </label>
              <span className="text-xs text-admin-muted">
                {name.length}/200
              </span>
            </div>
            <input
              id="product-name"
              value={name}
              maxLength={200}
              autoFocus
              disabled={submitting}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ví dụ: Áo thun nam basic"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-form-category"
                className={labelClass}
              >
                Danh mục
              </label>
              <select
                id="product-form-category"
                value={categoryId}
                disabled={selectDisabled}
                onChange={(event) => setCategoryId(event.target.value)}
                className={inputClass}
              >
                <option value="">
                  {optionsLoading ? "Đang tải..." : "Chọn danh mục"}
                </option>
                {categories.map((category) => (
                  <option
                    key={category.categoryId}
                    value={category.categoryId}
                  >
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="product-form-brand" className={labelClass}>
                Thương hiệu
              </label>
              <select
                id="product-form-brand"
                value={brandId}
                disabled={selectDisabled}
                onChange={(event) => setBrandId(event.target.value)}
                className={inputClass}
              >
                <option value="">
                  {optionsLoading ? "Đang tải..." : "Chọn thương hiệu"}
                </option>
                {brands.map((brand) => (
                  <option key={brand.brandId} value={brand.brandId}>
                    {brand.brandName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="product-description"
                className="text-sm font-medium text-admin-main"
              >
                Mô tả
              </label>
              <span className="text-xs text-admin-muted">
                {description.length}/5000
              </span>
            </div>
            <textarea
              id="product-description"
              rows={4}
              maxLength={5000}
              value={description}
              disabled={submitting}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Mô tả chất liệu, form dáng, cách bảo quản..."
              className={`${inputClass} resize-y`}
            />
          </div>

          <div>
            <p className={labelClass}>Ảnh sản phẩm</p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {preview ? (
                <div className="relative w-fit">
                  <ProductThumbnail
                    src={preview}
                    alt="Ảnh sản phẩm"
                    className="h-24 w-24"
                    iconClassName="h-8 w-8"
                  />
                  <button
                    type="button"
                    aria-label="Xóa ảnh đã chọn"
                    onClick={removeImage}
                    disabled={submitting}
                    className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-white text-admin-danger shadow"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-xl border border-dashed border-admin-border bg-admin-primary-soft/40 text-admin-primary">
                  <ImagePlus className="h-7 w-7" />
                </div>
              )}

              <div className="space-y-2">
                <label
                  htmlFor="product-image"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main hover:bg-admin-primary-soft/70"
                >
                  <ImagePlus className="h-4 w-4" />
                  {mode === "edit" ? "Chọn ảnh mới" : "Chọn ảnh"}
                </label>
                <input
                  id="product-image"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={submitting}
                  onChange={handleImageChange}
                />
                <p className="text-xs text-admin-muted">
                  JPG, PNG hoặc WEBP. Tối đa 10MB.
                </p>
                {mode === "edit" && !imageFile && (
                  <p className="text-xs text-admin-muted">
                    Không chọn ảnh mới để giữ ảnh hiện tại.
                  </p>
                )}
                {fileError && (
                  <p role="alert" className="text-xs text-red-600">
                    {fileError}
                  </p>
                )}
              </div>
            </div>
          </div>

          {fieldError && (
            <p role="alert" className="text-sm text-red-700">
              {fieldError}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main hover:bg-admin-primary-soft/70"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitDisabled}
              className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              )}
              {mode === "edit" ? "Lưu thay đổi" : "Tạo sản phẩm"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
