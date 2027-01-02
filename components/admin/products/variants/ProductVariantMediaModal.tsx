"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Images,
  LoaderCircle,
  Star,
  Trash2,
  X,
} from "lucide-react";

import { TableIconButton } from "@/components/admin/table";
import { cn } from "@/lib/utils/cn";
import type { ProductMedia } from "@/types/product-media.type";
import type {
  AssignProductVariantMediaRequest,
  ProductVariantDetail,
  ProductVariantMedia,
} from "@/types/product-variant.type";
import { ProductThumbnail } from "../ProductThumbnail";

type ProductVariantMediaModalProps = {
  variant: ProductVariantDetail | null;
  open: boolean;
  variantMedia: ProductVariantMedia[];
  variantMediaPending: boolean;
  variantMediaError?: string;
  onRetryVariantMedia: () => void;
  productMedia: ProductMedia[];
  productMediaPending: boolean;
  productMediaError?: string;
  onRetryProductMedia: () => void;
  submitting: boolean;
  removingMediaId?: number | null;
  error?: string;
  onClose: () => void;
  onAssign: (payload: AssignProductVariantMediaRequest) => Promise<void>;
  onRemove: (mediaId: number) => Promise<void>;
};

export function ProductVariantMediaModal({
  variant,
  open,
  variantMedia,
  variantMediaPending,
  variantMediaError,
  onRetryVariantMedia,
  productMedia,
  productMediaPending,
  productMediaError,
  onRetryProductMedia,
  submitting,
  removingMediaId,
  error,
  onClose,
  onAssign,
  onRemove,
}: ProductVariantMediaModalProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [featuredId, setFeaturedId] = useState<number | null>(null);
  const [localError, setLocalError] = useState("");
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null);

  const syncedVariantRef = useRef<number | null>(null);
  const serverIdsRef = useRef<number[]>([]);
  const serverFeaturedRef = useRef<number | null>(null);

  const serverItems = useMemo(
    () => [...variantMedia].sort((left, right) => left.position - right.position),
    [variantMedia],
  );
  const serverIds = useMemo(
    () => serverItems.map((item) => item.media.mediaId),
    [serverItems],
  );
  const serverFeaturedId = useMemo(
    () =>
      serverItems.find((item) => item.featured)?.media.mediaId ??
      serverIds[0] ??
      null,
    [serverItems, serverIds],
  );

  useEffect(() => {
    if (open) return;
    syncedVariantRef.current = null;
    serverIdsRef.current = [];
    serverFeaturedRef.current = null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedIds([]); setFeaturedId(null); setLocalError(""); setConfirmRemoveId(null);
  }, [open]);

  useEffect(() => {
    if (!open || !variant) return;
    const variantChanged = syncedVariantRef.current !== variant.productVariantId;
    const serverChanged =
      serverIdsRef.current.join(",") !== serverIds.join(",") ||
      serverFeaturedRef.current !== serverFeaturedId;
    if (!variantChanged && !serverChanged) return;

    const previousServer = new Set(serverIdsRef.current);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedIds((previous) => {
      if (variantChanged) return serverIds;
      const additions = previous.filter(
        (id) => !previousServer.has(id) && !serverIds.includes(id),
      );
      return [...serverIds, ...additions];
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFeaturedId((previous) => {
      if (variantChanged) return serverFeaturedId;
      if (
        previous !== null &&
        (serverIds.includes(previous) || !previousServer.has(previous))
      ) {
        return previous;
      }
      return serverFeaturedId;
    });
    setLocalError("");
    setConfirmRemoveId(null);
    syncedVariantRef.current = variant.productVariantId;
    serverIdsRef.current = serverIds;
    serverFeaturedRef.current = serverFeaturedId;
  }, [open, variant, serverIds, serverFeaturedId]);

  const removing = removingMediaId != null;
  const busy = submitting || removing;

  const mediaById = useMemo(() => {
    const map = new Map<number, ProductMedia>();
    for (const item of productMedia) map.set(item.mediaId, item);
    for (const item of serverItems) map.set(item.media.mediaId, item.media);
    return map;
  }, [productMedia, serverItems]);

  const serverIdSet = useMemo(() => new Set(serverIds), [serverIds]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const draftItems = selectedIds
    .map((id) => ({ id, media: mediaById.get(id) }))
    .filter(
      (item): item is { id: number; media: ProductMedia } =>
        Boolean(item.media),
    );

  const effectiveFeaturedId = featuredId ?? selectedIds[0] ?? null;
  const dirty =
    selectedIds.join(",") !== serverIds.join(",") ||
    effectiveFeaturedId !== serverFeaturedId;

  const removeDraftItem = (mediaId: number) => {
    const next = selectedIds.filter((id) => id !== mediaId);
    setSelectedIds(next);
    if (featuredId === mediaId) setFeaturedId(next[0] ?? null);
    if (confirmRemoveId === mediaId) setConfirmRemoveId(null);
    setLocalError("");
  };

  const handleToggleLibrary = (mediaId: number) => {
    if (busy) return;
    setLocalError("");
    setConfirmRemoveId(null);
    if (selectedSet.has(mediaId)) {
      removeDraftItem(mediaId);
      return;
    }
    setFeaturedId((previous) =>
      previous === null && selectedIds.length === 0 ? mediaId : previous,
    );
    setSelectedIds((previous) =>
      previous.includes(mediaId) ? previous : [...previous, mediaId],
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    if (busy) return;
    const target = index + direction;
    if (target < 0 || target >= selectedIds.length) return;
    const next = [...selectedIds];
    [next[index], next[target]] = [next[target], next[index]];
    setSelectedIds(next);
    setLocalError("");
  };

  const handleSelectFeatured = (mediaId: number) => {
    if (busy) return;
    setFeaturedId(mediaId);
    setLocalError("");
  };

  const handleRemoveClick = (mediaId: number) => {
    if (busy) return;
    setLocalError("");
    if (serverIdSet.has(mediaId)) {
      setConfirmRemoveId(mediaId);
      return;
    }
    removeDraftItem(mediaId);
  };

  const handleConfirmRemove = async (mediaId: number) => {
    if (busy) return;
    setLocalError("");
    try {
      await onRemove(mediaId);
    } catch {
      // Mutation error is surfaced through the error prop.
    } finally {
      setConfirmRemoveId(null);
    }
  };

  const handleSave = async () => {
    if (busy) return;
    setLocalError("");
    if (selectedIds.length === 0)
      return setLocalError("Vui lòng chọn ít nhất một media cho biến thể.");
    if (new Set(selectedIds).size !== selectedIds.length)
      return setLocalError("Danh sách media không được trùng nhau.");
    const featuredMediaId =
      featuredId !== null && selectedIds.includes(featuredId)
        ? featuredId
        : undefined;
    try {
      await onAssign({ mediaIds: selectedIds, featuredMediaId });
    } catch {
      // Mutation error is surfaced through the error prop.
    }
  };

  if (!open || !variant) return null;

  const alertMessage = localError || error;
  const productMediaHref = `/admin/products/${variant.productId}/media`;

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-admin-main/30 p-4"
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-media-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-admin-card shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-admin-border p-6">
          <div className="min-w-0">
            <h2
              id="variant-media-title"
              className="font-display text-lg font-semibold text-admin-main"
            >
              Quản lý media biến thể
            </h2>
            <p className="mt-1 truncate text-sm text-admin-muted">
              {variant.variantName}
            </p>
            <Link
              href={productMediaHref}
              className="mt-2 inline-flex text-xs font-medium text-admin-primary underline-offset-2 hover:underline"
            >
              Upload thêm media sản phẩm
            </Link>
          </div>
          <button
            type="button"
            aria-label="Đóng dialog"
            onClick={onClose}
            disabled={busy}
            className="rounded-xl p-2 text-admin-muted hover:bg-admin-primary-soft disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <section aria-labelledby="variant-draft-media-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="variant-draft-media-title"
                className="text-sm font-semibold text-admin-main"
              >
                Media đã gán / sẽ gán
              </h3>
              <span className="text-xs text-admin-muted">
                {selectedIds.length} ảnh · thứ tự hiển thị theo danh sách
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {variantMediaPending ? (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-admin-primary-soft/50 py-8 text-sm text-admin-muted">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Đang tải media biến thể...
                </div>
              ) : variantMediaError ? (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  <p>{variantMediaError}</p>
                  <button
                    type="button"
                    onClick={onRetryVariantMedia}
                    className="mt-2 font-medium underline"
                  >
                    Thử lại
                  </button>
                </div>
              ) : draftItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted">
                  <p>
                    Chưa có media nào được gán. Chọn ảnh từ thư viện bên dưới.
                  </p>
                  {serverIds.length > 0 && (
                    <p className="mt-2 text-xs text-amber-700">
                      Không thể lưu danh sách rỗng. Hãy gỡ từng media đã gán
                      bằng nút gỡ hoặc chọn lại media khác.
                    </p>
                  )}
                </div>
              ) : (
                draftItems.map((item, index) => {
                  const isFeatured = effectiveFeaturedId === item.id;
                  const isServerAssigned = serverIdSet.has(item.id);
                  const isRemoving = removingMediaId === item.id;
                  const isConfirming = confirmRemoveId === item.id;
                  const altText = item.media.altText || `Ảnh #${item.id}`;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex flex-wrap items-center gap-3 rounded-xl border px-3 py-3",
                        isFeatured
                          ? "border-admin-primary bg-admin-primary-soft/40"
                          : "border-admin-border",
                      )}
                    >
                      <ProductThumbnail
                        src={item.media.url}
                        alt={altText}
                        className="h-14 w-14"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            className="truncate text-sm font-medium text-admin-main"
                            title={altText}
                          >
                            {altText}
                          </p>
                          {isFeatured && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-admin-primary px-2 py-0.5 text-[11px] font-semibold text-white">
                              <Star className="h-3 w-3 fill-current" />
                              Ảnh đại diện
                            </span>
                          )}
                          <span className="inline-flex items-center rounded-full bg-admin-primary-soft px-2 py-0.5 text-[11px] font-medium text-admin-muted">
                            {isServerAssigned ? "Đã gán" : "Chưa lưu"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-admin-muted">
                          Vị trí {index} · Media #{item.id}
                        </p>
                      </div>

                      {isConfirming ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-red-700">
                            Gỡ khỏi biến thể?
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleConfirmRemove(item.id)}
                            disabled={removing}
                            className="inline-flex items-center justify-center rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white disabled:opacity-60"
                          >
                            {isRemoving ? (
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Xác nhận"
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            disabled={removing}
                            className="rounded-lg bg-admin-primary-soft px-2.5 py-1.5 text-xs font-medium text-admin-main disabled:opacity-60"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <div className="flex shrink-0 items-center gap-0.5">
                          <TableIconButton
                            label={`Đưa media #${item.id} lên`}
                            title="Di chuyển lên"
                            disabled={busy || index === 0}
                            onClick={() => moveItem(index, -1)}
                          >
                            <ArrowUp className="h-4 w-4" />
                          </TableIconButton>
                          <TableIconButton
                            label={`Đưa media #${item.id} xuống`}
                            title="Di chuyển xuống"
                            disabled={busy || index === draftItems.length - 1}
                            onClick={() => moveItem(index, 1)}
                          >
                            <ArrowDown className="h-4 w-4" />
                          </TableIconButton>
                          <button
                            type="button"
                            aria-label={`Chọn media #${item.id} làm ảnh đại diện`}
                            title={
                              isFeatured
                                ? "Đang là ảnh đại diện"
                                : "Chọn làm ảnh đại diện"
                            }
                            aria-pressed={isFeatured}
                            disabled={busy}
                            onClick={() => handleSelectFeatured(item.id)}
                            className={cn(
                              "grid h-8 w-8 place-items-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-50",
                              isFeatured
                                ? "text-admin-primary"
                                : "text-admin-muted hover:bg-admin-primary-soft hover:text-admin-main",
                            )}
                          >
                            <Star
                              className={cn(
                                "h-4 w-4",
                                isFeatured && "fill-current",
                              )}
                            />
                          </button>
                          {isRemoving ? (
                            <span className="grid h-8 w-8 place-items-center text-admin-muted">
                              <LoaderCircle className="h-4 w-4 animate-spin" />
                            </span>
                          ) : (
                            <TableIconButton
                              label={`Gỡ media #${item.id}`}
                              title="Gỡ media"
                              danger
                              disabled={busy}
                              onClick={() => handleRemoveClick(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </TableIconButton>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section aria-labelledby="variant-library-media-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="variant-library-media-title"
                className="text-sm font-semibold text-admin-main"
              >
                Thư viện media sản phẩm
              </h3>
              <Link
                href={productMediaHref}
                className="text-xs font-medium text-admin-primary underline-offset-2 hover:underline"
              >
                Quản lý media sản phẩm
              </Link>
            </div>
            <p className="mt-1 text-xs text-admin-muted">
              Upload ảnh mới trong trang media sản phẩm, sau đó chọn để gán cho
              biến thể.
            </p>

            <div className="mt-3">
              {productMediaPending ? (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-admin-primary-soft/50 py-8 text-sm text-admin-muted">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Đang tải thư viện media...
                </div>
              ) : productMediaError ? (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  <p>{productMediaError}</p>
                  <button
                    type="button"
                    onClick={onRetryProductMedia}
                    className="mt-2 font-medium underline"
                  >
                    Thử lại
                  </button>
                </div>
              ) : productMedia.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-admin-border px-4 py-8 text-center text-sm text-admin-muted">
                  <Images className="h-6 w-6" />
                  <p>Sản phẩm chưa có media nào.</p>
                  <Link
                    href={productMediaHref}
                    className="text-xs font-medium text-admin-primary underline-offset-2 hover:underline"
                  >
                    Sang trang media sản phẩm để upload
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {productMedia.map((media) => {
                    const isSelected = selectedSet.has(media.mediaId);
                    const altText = media.altText || `Ảnh #${media.mediaId}`;

                    return (
                      <button
                        key={media.mediaId}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={busy}
                        onClick={() => handleToggleLibrary(media.mediaId)}
                        className={cn(
                          "relative overflow-hidden rounded-xl border p-2 text-left transition disabled:cursor-not-allowed disabled:opacity-60",
                          isSelected
                            ? "border-admin-primary bg-admin-primary-soft/50"
                            : "border-admin-border hover:border-admin-primary/60 hover:bg-admin-primary-soft/30",
                        )}
                      >
                        <ProductThumbnail
                          src={media.url}
                          alt={altText}
                          className="h-28 w-full"
                          iconClassName="h-7 w-7"
                        />
                        {isSelected && (
                          <span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-admin-primary text-white shadow-sm">
                            <Check className="h-4 w-4" />
                          </span>
                        )}
                        <span
                          className="mt-2 block truncate px-1 text-xs font-medium text-admin-main"
                          title={altText}
                        >
                          {altText}
                        </span>
                        <span className="mt-0.5 block px-1 text-[11px] text-admin-muted">
                          {isSelected ? "Đã chọn" : "Chọn để gán"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="border-t border-admin-border p-6">
          {alertMessage && (
            <p
              role="alert"
              className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {alertMessage}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-admin-muted">
              {dirty ? "Có thay đổi chưa lưu." : "Chưa có thay đổi."}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={busy || !dirty || selectedIds.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
