"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Award, Plus, Search, X } from "lucide-react";
import { useBrands } from "@/hooks/useBrands";
import { brandService } from "@/services/brand.service";
import type { Brand, BrandRequest } from "@/lib/api/types";
import { BrandFormModal } from "@/components/admin/brands/BrandFormModal";
import {
  BrandSortDirection,
  BrandSortKey,
  BrandTable,
} from "@/components/admin/brands/BrandTable";
import { TableEmptyState } from "@/components/admin/table";
import { adminNotify } from "@/components/admin/adminNotification";
import { ConfirmDeleteDialog } from "@/components/admin/categories/ConfirmDeleteDialog";

type FormState = { mode: "create" | "edit"; brand?: Brand } | null;
const PAGE_SIZE = 10;

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}
function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export default function BrandsPage() {
  const queryClient = useQueryClient();
  const brandsQuery = useBrands();
  const [formState, setFormState] = useState<FormState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<BrandSortKey>("createdAt");
  const [sortDirection, setSortDirection] =
    useState<BrandSortDirection>("desc");
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  const saveMutation = useMutation({
    mutationFn: ({
      brand,
      mode,
      payload,
    }: {
      brand?: Brand;
      mode: "create" | "edit";
      payload: BrandRequest;
    }) =>
      mode === "edit" && brand
        ? brandService.updateBrand(brand.brandId, payload)
        : brandService.createBrand(payload),
  });
  const deleteMutation = useMutation({
    mutationFn: (brandId: number) => brandService.deleteBrand(brandId),
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(searchInput), 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    // Search/sort changes reset client-side pagination.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [searchTerm, sortKey, sortDirection]);

  const filteredBrands = useMemo(() => {
    const keyword = normalizeText(searchTerm.trim());
    return (brandsQuery.data ?? [])
      .filter(
        (brand) => !keyword || normalizeText(brand.brandName).includes(keyword),
      )
      .sort((first, second) => {
        const left =
          sortKey === "brandName"
            ? normalizeText(first.brandName)
            : new Date(first[sortKey]).getTime();
        const right =
          sortKey === "brandName"
            ? normalizeText(second.brandName)
            : new Date(second[sortKey]).getTime();
        if (left < right) return sortDirection === "asc" ? -1 : 1;
        if (left > right) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
  }, [brandsQuery.data, searchTerm, sortDirection, sortKey]);

  const pageCount = Math.max(1, Math.ceil(filteredBrands.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleBrands = filteredBrands.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const handleSort = (key: BrandSortKey) => {
    if (key === sortKey)
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDirection(key === "brandName" ? "asc" : "desc");
    }
  };

  const submitForm = async (payload: BrandRequest) => {
    if (!formState) return;
    try {
      const result = await saveMutation.mutateAsync({
        brand: formState.brand,
        mode: formState.mode,
        payload,
      });
      await queryClient.invalidateQueries({ queryKey: ["brands"] });
      if (formState.mode === "create" && result)
        setHighlightedId(result.brandId);
      adminNotify.success(
        formState.mode === "edit"
          ? "Cập nhật thương hiệu thành công."
          : "Tạo thương hiệu thành công.",
      );
      setFormState(null);
      window.setTimeout(() => setHighlightedId(null), 2000);
    } catch (error) {
      adminNotify.error(errorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.brandId);
      await queryClient.invalidateQueries({ queryKey: ["brands"] });
      adminNotify.success("Xóa thương hiệu thành công.");
      setDeleteTarget(null);
      setPage((current) => Math.min(current, pageCount));
    } catch (error) {
      adminNotify.error(errorMessage(error));
    }
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearchTerm("");
    setPage(1);
  };
  const isReady = !brandsQuery.isLoading && !brandsQuery.isError;
  const hasBrands = (brandsQuery.data?.length ?? 0) > 0;
  const hasNoResults = isReady && hasBrands && filteredBrands.length === 0;

  return (
    <section className="relative space-y-5 pb-4">
      <div className="rounded-2xl bg-admin-card p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-admin-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-admin-main">
              Thương hiệu
            </h2>
            <p className="mt-1 text-sm text-admin-muted">
              Quản lý danh sách thương hiệu sản phẩm.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFormState({ mode: "create" })}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-admin-primary/90"
          >
            <Plus className="h-4 w-4" />
            Thêm thương hiệu
          </button>
        </div>
        {isReady && hasBrands && (
          <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-11 w-full items-center gap-2 rounded-full bg-[#F7F9FA] px-4 sm:max-w-sm">
              <Search className="h-4 w-4 shrink-0 text-admin-muted" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                aria-label="Tìm thương hiệu"
                placeholder="Tìm thương hiệu..."
                className="min-w-0 flex-1 bg-transparent text-sm text-admin-main outline-none placeholder:text-admin-muted"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Xóa tìm kiếm"
                  onClick={clearSearch}
                  className="text-admin-muted hover:text-admin-main"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <span className="text-sm text-admin-muted">
              Tổng: {filteredBrands.length} thương hiệu
            </span>
          </div>
        )}
        {hasNoResults ? (
          <div className="rounded-2xl bg-[#F7F9FA] py-12 text-center">
            <p className="text-sm text-admin-muted">
              Không tìm thấy thương hiệu phù hợp với «{searchTerm}»
            </p>
            <button
              type="button"
              onClick={clearSearch}
              className="mt-3 text-sm font-medium text-admin-primary underline"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <BrandTable
            brands={visibleBrands}
            page={currentPage}
            pageSize={PAGE_SIZE}
            total={filteredBrands.length}
            sortKey={sortKey}
            sortDirection={sortDirection}
            highlightedId={highlightedId}
            loading={brandsQuery.isLoading}
            error={brandsQuery.isError}
            onRetry={() => void brandsQuery.refetch()}
            emptyState={
              <TableEmptyState
                icon={<Award className="h-10 w-10 text-admin-primary" />}
                title="Chưa có thương hiệu nào"
                description="Tạo thương hiệu đầu tiên để bắt đầu."
                action={
                  <button
                    type="button"
                    onClick={() => setFormState({ mode: "create" })}
                    className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Thêm thương hiệu đầu tiên
                  </button>
                }
              />
            }
            onSort={handleSort}
            onPageChange={setPage}
            onEdit={(brand) => setFormState({ mode: "edit", brand })}
            onDelete={setDeleteTarget}
          />
        )}
      </div>
      <BrandFormModal
        open={Boolean(formState)}
        mode={formState?.mode ?? "create"}
        brand={formState?.brand}
        submitting={saveMutation.isPending}
        onClose={() => setFormState(null)}
        onSubmit={submitForm}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        categoryName={deleteTarget?.brandName ?? ""}
        entityLabel="thương hiệu"
        warning="Các sản phẩm thuộc thương hiệu này có thể bị ảnh hưởng."
        submitting={deleteMutation.isPending}
        error={
          deleteMutation.error ? errorMessage(deleteMutation.error) : undefined
        }
        onClose={() => {
          if (!deleteMutation.isPending) {
            setDeleteTarget(null);
            deleteMutation.reset();
          }
        }}
        onConfirm={() => void handleDelete()}
      />
    </section>
  );
}
