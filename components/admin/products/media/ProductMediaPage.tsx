"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { adminNotify } from "@/components/admin/adminNotification";
import { ConfirmDeleteDialog } from "@/components/admin/categories/ConfirmDeleteDialog";
import { useDeleteProductMedia } from "@/hooks/useDeleteProductMedia";
import { useProductDetail } from "@/hooks/useProductDetail";
import { useProductMedia } from "@/hooks/useProductMedia";
import { useUpdateProductMedia } from "@/hooks/useUpdateProductMedia";
import { useUploadProductMedia } from "@/hooks/useUploadProductMedia";
import type { ProductMedia, ProductMediaUpdateRequest } from "@/types/product-media.type";
import { ProductMediaCard } from "./ProductMediaCard";
import { ProductMediaEditModal } from "./ProductMediaEditModal";
import { ProductMediaGridSkeleton } from "./ProductMediaGridSkeleton";
import { ProductMediaUploadModal } from "./ProductMediaUploadModal";

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export function ProductMediaPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const productQuery = useProductDetail(productId);
  const mediaQuery = useProductMedia(productId);
  const uploadMutation = useUploadProductMedia();
  const updateMutation = useUpdateProductMedia();
  const deleteMutation = useDeleteProductMedia();

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingMedia, setEditingMedia] = useState<ProductMedia | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductMedia | null>(null);

  const media = mediaQuery.data ?? [];
  const productName = productQuery.data?.name ?? `Sản phẩm #${productId}`;

  const handleUpload = async (file: File, altText: string) => {
    try {
      await uploadMutation.mutateAsync({ productId, file, mediaType: "IMAGE", altText: altText || undefined });
      adminNotify.success("Upload ảnh thành công.");
      setIsUploadOpen(false);
    } catch (error) {
      adminNotify.error(errorMessage(error));
      throw error;
    }
  };

  const handleUpdate = async (payload: ProductMediaUpdateRequest) => {
    if (!editingMedia) return;
    try {
      await updateMutation.mutateAsync({ productId, mediaId: editingMedia.mediaId, payload });
      adminNotify.success("Cập nhật media thành công.");
      setEditingMedia(null);
    } catch (error) {
      adminNotify.error(errorMessage(error));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ productId, mediaId: deleteTarget.mediaId });
      adminNotify.success("Xóa media thành công.");
      setDeleteTarget(null);
    } catch (error) {
      adminNotify.error(errorMessage(error));
    }
  };

  return (
    <section className="space-y-5 pb-4">
      <nav aria-label="Breadcrumb" className="text-sm text-admin-muted">
        <Link href="/admin/products" className="hover:text-admin-main">Sản phẩm</Link>
        <span className="mx-2">/</span>
        <span className="text-admin-main">Media sản phẩm</span>
      </nav>

      <div className="rounded-2xl bg-admin-card p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-admin-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Product #{productId}</p><h2 className="mt-1 font-display text-xl font-semibold text-admin-main">{productName}</h2><p className="mt-1 text-sm text-admin-muted">Quản lý ảnh dùng chung cho sản phẩm và các biến thể.</p></div>
          <button type="button" onClick={() => setIsUploadOpen(true)} className="inline-flex items-center justify-center rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-admin-primary/90">Upload ảnh</button>
        </div>

        <div className="pt-5">
          {mediaQuery.isPending ? (
            <ProductMediaGridSkeleton />
          ) : mediaQuery.isError ? (
            <div className="rounded-2xl bg-red-50 p-5 text-sm text-red-700"><p>{errorMessage(mediaQuery.error)}</p><button type="button" onClick={() => void mediaQuery.refetch()} className="mt-3 font-medium underline">Thử lại</button></div>
          ) : media.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center"><p className="font-display font-semibold text-admin-main">Chưa có media nào</p><p className="mt-1 text-sm text-admin-muted">Upload ảnh đầu tiên cho sản phẩm này.</p><button type="button" onClick={() => setIsUploadOpen(true)} className="mt-5 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white">Upload ảnh đầu tiên</button></div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{media.map((item) => <ProductMediaCard key={item.mediaId} media={item} onEdit={setEditingMedia} onDelete={setDeleteTarget} />)}</div>
          )}
        </div>
      </div>

      <ProductMediaUploadModal open={isUploadOpen} submitting={uploadMutation.isPending} error={uploadMutation.error ? errorMessage(uploadMutation.error) : undefined} onClose={() => { if (!uploadMutation.isPending) setIsUploadOpen(false); }} onSubmit={handleUpload} />
      <ProductMediaEditModal media={editingMedia} submitting={updateMutation.isPending} error={updateMutation.error ? errorMessage(updateMutation.error) : undefined} onClose={() => { if (!updateMutation.isPending) setEditingMedia(null); }} onSubmit={handleUpdate} />
      <ConfirmDeleteDialog open={Boolean(deleteTarget)} categoryName={deleteTarget?.altText || `#${deleteTarget?.mediaId ?? ""}`} entityLabel="media" warning="Không thể xóa media đang được sử dụng bởi ProductVariant." submitting={deleteMutation.isPending} error={deleteMutation.error ? errorMessage(deleteMutation.error) : undefined} onClose={() => { if (!deleteMutation.isPending) { setDeleteTarget(null); deleteMutation.reset(); } }} onConfirm={() => void handleDelete()} />
    </section>
  );
}
