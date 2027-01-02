"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";

import { adminNotify } from "@/components/admin/adminNotification";
import { ConfirmDeleteDialog } from "@/components/admin/categories/ConfirmDeleteDialog";
import { useCreateProductVariant } from "@/hooks/useCreateProductVariant";
import { useDeleteProductVariant } from "@/hooks/useDeleteProductVariant";
import { useGenerateProductVariants } from "@/hooks/useGenerateProductVariants";
import { useProductDetail } from "@/hooks/useProductDetail";
import { useProductMedia } from "@/hooks/useProductMedia";
import { useProductOptions } from "@/hooks/useProductOptions";
import { useProductVariantMedia } from "@/hooks/useProductVariantMedia";
import { useProductVariants } from "@/hooks/useProductVariants";
import { useAssignProductVariantMedia } from "@/hooks/useAssignProductVariantMedia";
import { useRemoveProductVariantMedia } from "@/hooks/useRemoveProductVariantMedia";
import { useToggleProductVariantStatus } from "@/hooks/useToggleProductVariantStatus";
import { useUpdateProductVariant } from "@/hooks/useUpdateProductVariant";
import { useUpdateProductVariantInventory } from "@/hooks/useUpdateProductVariantInventory";
import type { AssignProductVariantMediaRequest, GenerateVariantsRequest, ProductVariantCreateRequest, ProductVariantDetail, ProductVariantUpdateRequest, UpdateInventoryRequest } from "@/types/product-variant.type";
import { GenerateVariantsModal } from "./GenerateVariantsModal";
import { ProductVariantFormModal } from "./ProductVariantFormModal";
import { ProductVariantInventoryModal } from "./ProductVariantInventoryModal";
import { ProductVariantListSkeleton } from "./ProductVariantListSkeleton";
import { ProductVariantMediaModal } from "./ProductVariantMediaModal";
import { ProductVariantTable } from "./ProductVariantTable";

function errorMessage(error: unknown) { return error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại."; }

export function ProductVariantPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const productQuery = useProductDetail(productId);
  const productMediaQuery = useProductMedia(productId);
  const optionsQuery = useProductOptions(productId);
  const variantsQuery = useProductVariants(productId);
  const [mediaVariant, setMediaVariant] = useState<ProductVariantDetail | null>(null);
  const variantMediaQuery = useProductVariantMedia(mediaVariant?.productVariantId ?? 0);
  const createMutation = useCreateProductVariant();
  const generateMutation = useGenerateProductVariants();
  const updateMutation = useUpdateProductVariant();
  const deleteMutation = useDeleteProductVariant();
  const inventoryMutation = useUpdateProductVariantInventory();
  const statusMutation = useToggleProductVariantStatus();
  const assignMediaMutation = useAssignProductVariantMedia();
  const removeMediaMutation = useRemoveProductVariantMedia();

  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingVariant, setEditingVariant] = useState<ProductVariantDetail | null>(null);
  const [inventoryVariant, setInventoryVariant] = useState<ProductVariantDetail | null>(null);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductVariantDetail | null>(null);
  const options = useMemo(() => [...(optionsQuery.data ?? [])].sort((left, right) => left.position - right.position), [optionsQuery.data]);
  const variants = useMemo(() => [...(variantsQuery.data ?? [])].sort((left, right) => left.productVariantId - right.productVariantId), [variantsQuery.data]);
  const productName = productQuery.data?.name ?? `Sản phẩm #${productId}`;

  const handleVariantSubmit = async (payload: ProductVariantCreateRequest | ProductVariantUpdateRequest) => {
    try {
      if (editingVariant) {
        await updateMutation.mutateAsync({ productId, variantId: editingVariant.productVariantId, payload: payload as ProductVariantUpdateRequest });
        adminNotify.success("Cập nhật variant thành công.");
      } else {
        await createMutation.mutateAsync({ productId, payload: payload as ProductVariantCreateRequest });
        adminNotify.success("Tạo variant thành công.");
      }
      setFormMode(null); setEditingVariant(null);
    } catch (error) { adminNotify.error(errorMessage(error)); throw error; }
  };

  const handleGenerate = async (payload: GenerateVariantsRequest) => {
    try {
      const created = await generateMutation.mutateAsync({ productId, payload });
      adminNotify.success(`Đã tạo ${created?.length ?? 0} variant mới.`);
      setIsGenerateOpen(false);
    } catch (error) { adminNotify.error(errorMessage(error)); throw error; }
  };

  const handleInventory = async (payload: UpdateInventoryRequest) => {
    if (!inventoryVariant) return;
    try {
      await inventoryMutation.mutateAsync({ productId, variantId: inventoryVariant.productVariantId, payload });
      adminNotify.success("Cập nhật tồn kho thành công."); setInventoryVariant(null);
    } catch (error) { adminNotify.error(errorMessage(error)); throw error; }
  };

  const handleToggleStatus = async (variant: ProductVariantDetail) => {
    try {
      await statusMutation.mutateAsync({ productId, variantId: variant.productVariantId });
      adminNotify.success(variant.active ? "Đã ẩn variant." : "Đã bật variant.");
    } catch (error) { adminNotify.error(errorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync({ productId, variantId: deleteTarget.productVariantId });
      adminNotify.success("Xóa variant thành công."); setDeleteTarget(null);
    } catch (error) { adminNotify.error(errorMessage(error)); }
  };

  const handleAssignMedia = async (payload: AssignProductVariantMediaRequest) => {
    if (!mediaVariant) return;
    assignMediaMutation.reset();
    try {
      await assignMediaMutation.mutateAsync({
        productId,
        variantId: mediaVariant.productVariantId,
        payload,
      });
      adminNotify.success("Cập nhật media biến thể thành công.");
    } catch (error) {
      adminNotify.error(errorMessage(error));
      throw error;
    }
  };

  const handleRemoveMedia = async (mediaId: number) => {
    if (!mediaVariant) return;
    removeMediaMutation.reset();
    try {
      await removeMediaMutation.mutateAsync({
        productId,
        variantId: mediaVariant.productVariantId,
        mediaId,
      });
      adminNotify.success("Gỡ media khỏi biến thể thành công.");
    } catch (error) {
      adminNotify.error(errorMessage(error));
      throw error;
    }
  };

  const closeMediaModal = () => {
    if (assignMediaMutation.isPending || removeMediaMutation.isPending) return;
    setMediaVariant(null);
    assignMediaMutation.reset();
    removeMediaMutation.reset();
  };

  const modalSubmitting = createMutation.isPending || updateMutation.isPending;
  const modalError = createMutation.error ? errorMessage(createMutation.error) : updateMutation.error ? errorMessage(updateMutation.error) : undefined;

  return <section className="space-y-5 pb-4">
    <nav aria-label="Breadcrumb" className="text-sm text-admin-muted"><Link href="/admin/products" className="hover:text-admin-main">Sản phẩm</Link><span className="mx-2">/</span><span className="text-admin-main">Variants sản phẩm</span></nav>
    <div className="rounded-2xl bg-admin-card p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6">
      <div className="flex flex-col gap-4 border-b border-admin-border pb-5 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Product #{productId}</p><h2 className="mt-1 font-display text-xl font-semibold text-admin-main">{productName}</h2><p className="mt-1 text-sm text-admin-muted">Quản lý tổ hợp option, giá, tồn kho và trạng thái bán của sản phẩm.</p></div><div className="flex flex-wrap gap-2"><button type="button" onClick={() => setIsGenerateOpen(true)} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main hover:bg-admin-primary-soft/70">Generate variants</button><button type="button" onClick={() => { setEditingVariant(null); setFormMode("create"); }} className="rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-admin-primary/90">Tạo variant</button></div></div>
      <div className="pt-5">{variantsQuery.isPending ? <ProductVariantListSkeleton /> : variantsQuery.isError ? <div className="rounded-2xl bg-red-50 p-5 text-sm text-red-700"><p>{errorMessage(variantsQuery.error)}</p><button type="button" onClick={() => void variantsQuery.refetch()} className="mt-3 font-medium underline">Thử lại</button></div> : variants.length === 0 ? <div className="flex flex-col items-center justify-center py-16 text-center"><p className="font-display font-semibold text-admin-main">Chưa có variant nào</p><p className="mt-1 max-w-md text-sm text-admin-muted">Tạo variant thủ công hoặc generate toàn bộ tổ hợp từ các option của sản phẩm.</p><div className="mt-5 flex gap-2"><button type="button" onClick={() => setIsGenerateOpen(true)} className="rounded-xl bg-admin-primary-soft px-4 py-2.5 text-sm font-medium text-admin-main">Generate</button><button type="button" onClick={() => { setEditingVariant(null); setFormMode("create"); }} className="rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white">Tạo variant</button></div></div> : <ProductVariantTable variants={variants} togglingId={statusMutation.isPending ? (statusMutation.variables?.variantId ?? null) : null} onMedia={(variant) => { assignMediaMutation.reset(); removeMediaMutation.reset(); setMediaVariant(variant); }} onEdit={(variant) => { setEditingVariant(variant); setFormMode("edit"); }} onInventory={setInventoryVariant} onToggleStatus={(variant) => void handleToggleStatus(variant)} onDelete={setDeleteTarget} />}</div>
    </div>
    <ProductVariantFormModal mode={formMode ?? "create"} variant={editingVariant} options={options} open={Boolean(formMode)} submitting={modalSubmitting} error={modalError} onClose={() => { if (!modalSubmitting) { setFormMode(null); setEditingVariant(null); } }} onSubmit={handleVariantSubmit} />
    <GenerateVariantsModal options={options} open={isGenerateOpen} submitting={generateMutation.isPending} error={generateMutation.error ? errorMessage(generateMutation.error) : undefined} onClose={() => { if (!generateMutation.isPending) setIsGenerateOpen(false); }} onSubmit={handleGenerate} />
    <ProductVariantInventoryModal variant={inventoryVariant} open={Boolean(inventoryVariant)} submitting={inventoryMutation.isPending} error={inventoryMutation.error ? errorMessage(inventoryMutation.error) : undefined} onClose={() => { if (!inventoryMutation.isPending) setInventoryVariant(null); }} onSubmit={handleInventory} />
    <ProductVariantMediaModal variant={mediaVariant} open={Boolean(mediaVariant)} variantMedia={variantMediaQuery.data ?? []} variantMediaPending={variantMediaQuery.isPending} variantMediaError={variantMediaQuery.isError ? errorMessage(variantMediaQuery.error) : undefined} onRetryVariantMedia={() => void variantMediaQuery.refetch()} productMedia={productMediaQuery.data ?? []} productMediaPending={productMediaQuery.isPending} productMediaError={productMediaQuery.isError ? errorMessage(productMediaQuery.error) : undefined} onRetryProductMedia={() => void productMediaQuery.refetch()} submitting={assignMediaMutation.isPending} removingMediaId={removeMediaMutation.isPending ? removeMediaMutation.variables?.mediaId : null} error={assignMediaMutation.error ? errorMessage(assignMediaMutation.error) : removeMediaMutation.error ? errorMessage(removeMediaMutation.error) : undefined} onClose={closeMediaModal} onAssign={handleAssignMedia} onRemove={handleRemoveMedia} />
    <ConfirmDeleteDialog open={Boolean(deleteTarget)} categoryName={deleteTarget?.variantName ?? ""} entityLabel="variant" warning="Variant và các liên kết option value của nó sẽ bị xóa." submitting={deleteMutation.isPending} error={deleteMutation.error ? errorMessage(deleteMutation.error) : undefined} onClose={() => { if (!deleteMutation.isPending) { setDeleteTarget(null); deleteMutation.reset(); } }} onConfirm={() => void handleDelete()} />
  </section>;
}
