"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";

import { adminNotify } from "@/components/admin/adminNotification";
import { ConfirmDeleteDialog } from "@/components/admin/categories/ConfirmDeleteDialog";
import { useCreateProductOption } from "@/hooks/useCreateProductOption";
import { useCreateProductOptionValue } from "@/hooks/useCreateProductOptionValue";
import { useDeleteProductOption } from "@/hooks/useDeleteProductOption";
import { useDeleteProductOptionValue } from "@/hooks/useDeleteProductOptionValue";
import { useProductDetail } from "@/hooks/useProductDetail";
import { useProductOptions } from "@/hooks/useProductOptions";
import { useUpdateProductOption } from "@/hooks/useUpdateProductOption";
import { useUpdateProductOptionValue } from "@/hooks/useUpdateProductOptionValue";
import type { ProductOption, ProductOptionRequest, ProductOptionUpdateRequest, ProductOptionValue, ProductOptionValueRequest } from "@/types/product-option.type";
import { ProductOptionFormModal } from "./ProductOptionFormModal";
import { ProductOptionListSkeleton } from "./ProductOptionListSkeleton";
import { ProductOptionRow } from "./ProductOptionRow";
import { ProductOptionValueFormModal } from "./ProductOptionValueFormModal";

type ValueModalState = { option: ProductOption; value: ProductOptionValue | null } | null;
type DeleteTarget = { type: "option"; option: ProductOption } | { type: "value"; option: ProductOption; value: ProductOptionValue } | null;

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export function ProductOptionPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const productQuery = useProductDetail(productId);
  const optionsQuery = useProductOptions(productId);
  const createOptionMutation = useCreateProductOption();
  const updateOptionMutation = useUpdateProductOption();
  const deleteOptionMutation = useDeleteProductOption();
  const createValueMutation = useCreateProductOptionValue();
  const updateValueMutation = useUpdateProductOptionValue();
  const deleteValueMutation = useDeleteProductOptionValue();

  const [expandedOptionId, setExpandedOptionId] = useState<number | null>(null);
  const [isCreateOptionOpen, setIsCreateOptionOpen] = useState(false);
  const [editingOption, setEditingOption] = useState<ProductOption | null>(null);
  const [valueModal, setValueModal] = useState<ValueModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const options = useMemo(() => [...(optionsQuery.data ?? [])].sort((left, right) => left.position - right.position), [optionsQuery.data]);
  const productName = productQuery.data?.name ?? `Sản phẩm #${productId}`;
  const optionFormOpen = isCreateOptionOpen || Boolean(editingOption);

  const handleOptionSubmit = async (payload: ProductOptionRequest | ProductOptionUpdateRequest) => {
    try {
      if (editingOption) {
        await updateOptionMutation.mutateAsync({ productId, optionId: editingOption.optionId, payload: payload as ProductOptionUpdateRequest });
        adminNotify.success("Cập nhật option thành công.");
        setEditingOption(null);
      } else {
        await createOptionMutation.mutateAsync({ productId, payload: payload as ProductOptionRequest });
        adminNotify.success("Tạo option thành công.");
        setIsCreateOptionOpen(false);
      }
    } catch (error) {
      adminNotify.error(errorMessage(error));
      throw error;
    }
  };

  const handleValueSubmit = async (payload: ProductOptionValueRequest) => {
    if (!valueModal) return;
    try {
      if (valueModal.value) {
        await updateValueMutation.mutateAsync({ productId, optionId: valueModal.option.optionId, valueId: valueModal.value.optionValueId, payload });
        adminNotify.success("Cập nhật option value thành công.");
      } else {
        await createValueMutation.mutateAsync({ productId, optionId: valueModal.option.optionId, payload });
        adminNotify.success("Tạo option value thành công.");
      }
      setValueModal(null);
    } catch (error) {
      adminNotify.error(errorMessage(error));
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "option") {
        await deleteOptionMutation.mutateAsync({ productId, optionId: deleteTarget.option.optionId });
        if (expandedOptionId === deleteTarget.option.optionId) setExpandedOptionId(null);
        adminNotify.success("Xóa option thành công.");
      } else {
        await deleteValueMutation.mutateAsync({ productId, optionId: deleteTarget.option.optionId, valueId: deleteTarget.value.optionValueId });
        adminNotify.success("Xóa option value thành công.");
      }
      setDeleteTarget(null);
    } catch (error) {
      adminNotify.error(errorMessage(error));
    }
  };

  const deleteSubmitting = deleteOptionMutation.isPending || deleteValueMutation.isPending;
  const deleteError = deleteOptionMutation.error ?? deleteValueMutation.error;

  return (
    <section className="space-y-5 pb-4">
      <nav aria-label="Breadcrumb" className="text-sm text-admin-muted"><Link href="/admin/products" className="hover:text-admin-main">Sản phẩm</Link><span className="mx-2">/</span><span className="text-admin-main">Options sản phẩm</span></nav>
      <div className="rounded-2xl bg-admin-card p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-admin-border pb-5 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-admin-muted">Product #{productId}</p><h2 className="mt-1 font-display text-xl font-semibold text-admin-main">{productName}</h2><p className="mt-1 text-sm text-admin-muted">Quản lý option và các giá trị dùng để tạo ProductVariant.</p></div><button type="button" onClick={() => setIsCreateOptionOpen(true)} className="rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-admin-primary/90">Thêm option</button></div>
        <div className="pt-5">{optionsQuery.isPending ? <ProductOptionListSkeleton /> : optionsQuery.isError ? <div className="rounded-2xl bg-red-50 p-5 text-sm text-red-700"><p>{errorMessage(optionsQuery.error)}</p><button type="button" onClick={() => void optionsQuery.refetch()} className="mt-3 font-medium underline">Thử lại</button></div> : options.length === 0 ? <div className="flex flex-col items-center justify-center py-16 text-center"><p className="font-display font-semibold text-admin-main">Chưa có option nào</p><p className="mt-1 text-sm text-admin-muted">Tạo option đầu tiên cho sản phẩm này.</p><button type="button" onClick={() => setIsCreateOptionOpen(true)} className="mt-5 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white">Thêm option đầu tiên</button></div> : <div className="space-y-3">{options.map((option) => <ProductOptionRow key={option.optionId} option={option} expanded={expandedOptionId === option.optionId} onToggle={() => setExpandedOptionId((current) => current === option.optionId ? null : option.optionId)} onEdit={setEditingOption} onDelete={(item) => setDeleteTarget({ type: "option", option: item })} onAddValue={(item) => setValueModal({ option: item, value: null })} onEditValue={(option, value) => setValueModal({ option, value })} onDeleteValue={(option, value) => setDeleteTarget({ type: "value", option, value })} />)}</div>}</div>
      </div>

      <ProductOptionFormModal mode={editingOption ? "edit" : "create"} option={editingOption} open={optionFormOpen} submitting={createOptionMutation.isPending || updateOptionMutation.isPending} error={createOptionMutation.error ? errorMessage(createOptionMutation.error) : updateOptionMutation.error ? errorMessage(updateOptionMutation.error) : undefined} onClose={() => { if (!createOptionMutation.isPending && !updateOptionMutation.isPending) { setIsCreateOptionOpen(false); setEditingOption(null); } }} onSubmit={handleOptionSubmit} />
      <ProductOptionValueFormModal mode={valueModal?.value ? "edit" : "create"} value={valueModal?.value ?? null} open={Boolean(valueModal)} submitting={createValueMutation.isPending || updateValueMutation.isPending} error={createValueMutation.error ? errorMessage(createValueMutation.error) : updateValueMutation.error ? errorMessage(updateValueMutation.error) : undefined} onClose={() => { if (!createValueMutation.isPending && !updateValueMutation.isPending) setValueModal(null); }} onSubmit={handleValueSubmit} />
      <ConfirmDeleteDialog open={Boolean(deleteTarget)} categoryName={deleteTarget?.type === "value" ? deleteTarget.value.value : deleteTarget?.option.name ?? ""} entityLabel={deleteTarget?.type === "value" ? "option value" : "option"} warning={deleteTarget?.type === "value" ? "Không thể xóa value đang được ProductVariant sử dụng." : "Không thể xóa option nếu value của nó đang được ProductVariant sử dụng."} submitting={deleteSubmitting} error={deleteError ? errorMessage(deleteError) : undefined} onClose={() => { if (!deleteSubmitting) { setDeleteTarget(null); deleteOptionMutation.reset(); deleteValueMutation.reset(); } }} onConfirm={() => void handleDelete()} />
    </section>
  );
}
