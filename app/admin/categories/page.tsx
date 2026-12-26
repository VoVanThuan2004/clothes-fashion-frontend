"use client";

import { useCallback, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FolderOpen, Plus } from "lucide-react";
import { useCategoryTree } from "@/hooks/useCategoryTree";
import { categoryService } from "@/services/category.service";
import type { Category, CategoryRequest, CategoryUpdate } from "@/lib/api/types";
import { CategoryFormModal } from "@/components/admin/categories/CategoryFormModal";
import { CategoryTable } from "@/components/admin/categories/CategoryTable";
import { adminNotify } from "@/components/admin/adminNotification";
import { ConfirmDeleteDialog } from "@/components/admin/categories/ConfirmDeleteDialog";
import { TableEmptyState } from "@/components/admin/table";

type FormState = { mode: "create" | "edit"; category?: Category; parent?: Category } | null;

function errorMessage(error: unknown) { return error instanceof Error ? error.message : "Đã xảy ra lỗi. Vui lòng thử lại."; }

export default function CategoriesPage() {
  const { rootQuery, invalidateParent, invalidateParents, getLoadedCategories } = useCategoryTree();
  const [formState, setFormState] = useState<FormState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [, forceCacheUpdate] = useState(0);
  const [expandCategoryId, setExpandCategoryId] = useState<number | null>(null);

  const saveMutation = useMutation({ mutationFn: ({ category, mode, payload }: { category?: Category; mode: "create" | "edit"; payload: CategoryRequest | CategoryUpdate }) => mode === "edit" && category ? categoryService.updateCategory(category.categoryId, payload) : categoryService.createCategory(payload) });
  const deleteMutation = useMutation({ mutationFn: (categoryId: number) => categoryService.deleteCategory(categoryId) });
  const availableCategories = getLoadedCategories();
  const handleChildrenLoaded = useCallback(() => forceCacheUpdate((value) => value + 1), []);

  const submitForm = async (payload: CategoryRequest | CategoryUpdate) => {
    if (!formState) return;
    try {
      await saveMutation.mutateAsync({ category: formState.category, mode: formState.mode, payload });
      await invalidateParents([formState.category?.parentId ?? null, payload.parentId ?? null]);
      if (formState.parent) setExpandCategoryId(formState.parent.categoryId);
      adminNotify.success(formState.mode === "edit" ? "Cập nhật danh mục thành công." : "Tạo danh mục thành công.");
      setFormState(null);
    } catch (error) { adminNotify.error(errorMessage(error)); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.categoryId);
      await invalidateParent(deleteTarget.parentId);
      adminNotify.success("Xóa danh mục thành công.");
      setDeleteTarget(null);
    } catch (error) { adminNotify.error(errorMessage(error)); }
  };

  return (
    <section className="relative space-y-5 pb-4">
      <div className="rounded-2xl bg-admin-card p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-admin-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-admin-main">Danh mục sản phẩm</h2>
            <p className="mt-1 text-sm text-admin-muted">Quản lý cấu trúc danh mục cha – con.</p>
          </div>
          <button type="button" onClick={() => setFormState({ mode: "create" })} className="inline-flex items-center justify-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-admin-primary/90">
            <Plus className="h-4 w-4" />
            Thêm danh mục
          </button>
        </div>
        <CategoryTable
          categories={rootQuery.data ?? []}
          expandCategoryId={expandCategoryId}
          loading={rootQuery.isLoading}
          error={rootQuery.isError}
          onRetry={() => void rootQuery.refetch()}
          emptyState={
            <TableEmptyState
              icon={<FolderOpen className="h-10 w-10 text-admin-primary" />}
              title="Chưa có danh mục nào"
              description="Tạo danh mục đầu tiên để bắt đầu."
              action={
                <button type="button" onClick={() => setFormState({ mode: "create" })} className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white">
                  <Plus className="h-4 w-4" />
                  Thêm danh mục đầu tiên
                </button>
              }
            />
          }
          onEdit={(category) => setFormState({ mode: "edit", category })}
          onAddChild={(parent) => setFormState({ mode: "create", parent })}
          onDelete={setDeleteTarget}
          onChildrenLoaded={handleChildrenLoaded}
        />
      </div>
      <CategoryFormModal open={Boolean(formState)} mode={formState?.mode ?? "create"} category={formState?.category} parent={formState?.parent} availableCategories={availableCategories} submitting={saveMutation.isPending} onClose={() => setFormState(null)} onSubmit={submitForm} />
      <ConfirmDeleteDialog open={Boolean(deleteTarget)} categoryName={deleteTarget?.categoryName ?? ""} submitting={deleteMutation.isPending} error={deleteMutation.error ? errorMessage(deleteMutation.error) : undefined} onClose={() => { if (!deleteMutation.isPending) { setDeleteTarget(null); deleteMutation.reset(); } }} onConfirm={() => void handleDelete()} />
    </section>
  );
}
