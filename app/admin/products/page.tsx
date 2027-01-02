"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Package, Plus, Search } from "lucide-react";
import type {
  Product,
  ProductRequest,
  ProductSearchParams,
  ProductSortBy,
  SortDirection,
} from "@/lib/api/types";
import { useProducts } from "@/hooks/useProducts";
import { useAllCategories } from "@/hooks/useAllCategories";
import { useBrands } from "@/hooks/useBrands";
import { productService } from "@/services/product.service";
import { adminNotify } from "@/components/admin/adminNotification";
import { ConfirmDeleteDialog } from "@/components/admin/categories/ConfirmDeleteDialog";
import { TableEmptyState } from "@/components/admin/table";
import {
  buildCategoryNameMap,
  buildCategoryOptions,
} from "@/lib/utils/category-options";
import {
  ProductFilters,
  type ProductStatusFilter,
} from "@/components/admin/products/ProductFilters";
import { ProductFormModal } from "@/components/admin/products/ProductFormModal";
import { ProductTable } from "@/components/admin/products/ProductTable";

type FormState = { mode: "create" } | { mode: "edit"; product: Product } | null;

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export default function ProductsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formState, setFormState] = useState<FormState>(null);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [highlightedId, setHighlightedId] = useState<number | null>(null);

  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [brandId, setBrandId] = useState<number | null>(null);
  const [status, setStatus] = useState<ProductStatusFilter>("all");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [pageSize, setPageSize] = useState(15);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<ProductSortBy>("createdAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setKeyword(keywordInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [keywordInput]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinPrice(minPriceInput);
      setMaxPrice(maxPriceInput);
      setPage(1);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [maxPriceInput, minPriceInput]);

  const categoriesQuery = useAllCategories();
  const brandsQuery = useBrands();
  const brands = brandsQuery.data ?? [];
  const categoryOptions = useMemo(
    () => buildCategoryOptions(categoriesQuery.data ?? []),
    [categoriesQuery.data],
  );
  const categoryNames = useMemo(
    () => buildCategoryNameMap(categoriesQuery.data ?? []),
    [categoriesQuery.data],
  );
  const brandNames = useMemo(() => {
    const map = new Map<number, string>();
    for (const brand of brandsQuery.data ?? []) {
      map.set(brand.brandId, brand.brandName);
    }
    return map;
  }, [brandsQuery.data]);

  const parsedMinPrice = minPrice.trim() === "" ? undefined : Number(minPrice);
  const parsedMaxPrice = maxPrice.trim() === "" ? undefined : Number(maxPrice);
  const invalidMinPrice =
    parsedMinPrice !== undefined &&
    (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0);
  const invalidMaxPrice =
    parsedMaxPrice !== undefined &&
    (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0);
  const priceRangeError =
    !invalidMinPrice &&
    !invalidMaxPrice &&
    parsedMinPrice !== undefined &&
    parsedMaxPrice !== undefined &&
    parsedMinPrice > parsedMaxPrice;
  const priceError =
    invalidMinPrice || invalidMaxPrice
      ? "Giá không được âm hoặc không hợp lệ."
      : priceRangeError
        ? "Giá từ không được lớn hơn giá đến."
        : undefined;
  const effectiveMinPrice = priceError ? undefined : parsedMinPrice;
  const effectiveMaxPrice = priceError ? undefined : parsedMaxPrice;

  const queryParams = useMemo<ProductSearchParams>(
    () => ({
      page: page - 1,
      size: pageSize,
      keyword,
      categoryIds: categoryId ? [categoryId] : undefined,
      brandIds: brandId ? [brandId] : undefined,
      minPrice: effectiveMinPrice,
      maxPrice: effectiveMaxPrice,
      isActive: status === "all" ? undefined : status === "active",
      sortBy: sortKey,
      direction: sortDirection,
    }),
    [
      brandId,
      categoryId,
      effectiveMaxPrice,
      effectiveMinPrice,
      keyword,
      page,
      pageSize,
      sortDirection,
      sortKey,
      status,
    ],
  );

  const productsQuery = useProducts(queryParams);
  const products = productsQuery.data?.content ?? [];
  const total = productsQuery.data?.totalElements ?? 0;

  const createMutation = useMutation({
    mutationFn: ({
      payload,
      image,
    }: {
      payload: ProductRequest;
      image: File;
    }) => productService.createProduct(payload, image),
  });
  const updateMutation = useMutation({
    mutationFn: ({
      productId,
      payload,
      image,
    }: {
      productId: number;
      payload: ProductRequest;
      image: File | null;
    }) => productService.updateProduct(productId, payload, image),
  });
  const deleteMutation = useMutation({
    mutationFn: (productId: number) => productService.deleteProduct(productId),
  });
  const toggleMutation = useMutation({
    mutationFn: (productId: number) =>
      productService.toggleProductActive(productId),
  });

  const optionsLoading = categoriesQuery.isLoading || brandsQuery.isLoading;
  const optionsError = categoriesQuery.isError || brandsQuery.isError;
  const optionsErrorMessage = optionsError
    ? "Không thể tải danh mục/thương hiệu. Vui lòng thử lại."
    : undefined;
  const retryOptions = () => {
    void categoriesQuery.refetch();
    void brandsQuery.refetch();
  };

  const hasActiveFilters =
    Boolean(keyword) ||
    categoryId !== null ||
    brandId !== null ||
    status !== "all" ||
    minPriceInput.trim() !== "" ||
    maxPriceInput.trim() !== "";

  const resetFilters = () => {
    setKeywordInput("");
    setKeyword("");
    setCategoryId(null);
    setBrandId(null);
    setStatus("all");
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
  };

  const openCreate = () => {
    setFormError("");
    setFormState({ mode: "create" });
  };

  const openEdit = (product: Product) => {
    setFormError("");
    setFormState({ mode: "edit", product });
  };

  const closeForm = () => {
    setFormState(null);
    setFormError("");
  };

  const handleCategoryChange = (value: number | null) => {
    setCategoryId(value);
    setPage(1);
  };

  const handleBrandChange = (value: number | null) => {
    setBrandId(value);
    setPage(1);
  };

  const handleStatusChange = (value: ProductStatusFilter) => {
    setStatus(value);
    setPage(1);
  };

  const handlePageSizeChange = (value: number) => {
    setPageSize(value);
    setPage(1);
  };

  const handleSort = (key: ProductSortBy) => {
    if (key === sortKey) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(key === "name" ? "asc" : "desc");
    }
    setPage(1);
  };

  const submitForm = async (payload: ProductRequest, image: File | null) => {
    if (!formState) return;

    setFormError("");

    try {
      if (formState.mode === "create") {
        if (!image) {
          setFormError("Vui lòng chọn ảnh sản phẩm.");
          return;
        }

        const result = await createMutation.mutateAsync({ payload, image });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        setPage(1);
        setSortKey("createdAt");
        setSortDirection("desc");
        if (result) setHighlightedId(result.productId);
        window.setTimeout(() => setHighlightedId(null), 2000);
        adminNotify.success(
          "Tạo sản phẩm thành công. Sản phẩm mới đang ở trạng thái ẩn.",
        );
      } else {
        const result = await updateMutation.mutateAsync({
          productId: formState.product.productId,
          payload,
          image,
        });
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        if (result) setHighlightedId(result.productId);
        window.setTimeout(() => setHighlightedId(null), 2000);
        adminNotify.success("Cập nhật sản phẩm thành công.");
      }

      closeForm();
    } catch (error) {
      const message = errorMessage(error);
      setFormError(message);
      adminNotify.error(message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync(deleteTarget.productId);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      const remaining = Math.max(0, total - 1);
      const lastPage = Math.max(1, Math.ceil(remaining / pageSize));
      setPage((current) => Math.min(current, lastPage));
      adminNotify.success("Xóa sản phẩm thành công.");
      setDeleteTarget(null);
    } catch (error) {
      adminNotify.error(errorMessage(error));
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      const active = await toggleMutation.mutateAsync(product.productId);
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      adminNotify.success(
        active ? "Đã bật hiển thị sản phẩm." : "Đã tắt hiển thị sản phẩm.",
      );
    } catch (error) {
      adminNotify.error(errorMessage(error));
    }
  };

  const togglingId = toggleMutation.isPending
    ? (toggleMutation.variables ?? null)
    : null;

  const emptyState = hasActiveFilters ? (
    <TableEmptyState
      icon={<Search className="h-10 w-10 text-admin-primary" />}
      title="Không tìm thấy sản phẩm phù hợp"
      description="Thử điều chỉnh bộ lọc hoặc từ khóa."
      action={
        <button
          type="button"
          onClick={resetFilters}
          className="text-sm font-medium text-admin-primary underline"
        >
          Xóa bộ lọc
        </button>
      }
    />
  ) : (
    <TableEmptyState
      icon={<Package className="h-10 w-10 text-admin-primary" />}
      title="Chưa có sản phẩm nào"
      description="Tạo sản phẩm đầu tiên để bắt đầu."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white"
        >
          <Plus className="h-4 w-4" />
          Thêm sản phẩm đầu tiên
        </button>
      }
    />
  );

  return (
    <section className="space-y-5 pb-4">
      <div className="rounded-2xl bg-admin-card p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-admin-border pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-admin-main">
              Sản phẩm
            </h2>
            <p className="mt-1 text-sm text-admin-muted">
              Quản lý sản phẩm gốc, thông tin cơ bản và trạng thái hiển thị.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-admin-primary px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-admin-primary/90"
          >
            <Plus className="h-4 w-4" />
            Thêm sản phẩm
          </button>
        </div>

        <ProductFilters
          keyword={keywordInput}
          onKeywordChange={setKeywordInput}
          categories={categoryOptions}
          categoryId={categoryId}
          onCategoryChange={handleCategoryChange}
          brands={brands}
          brandId={brandId}
          onBrandChange={handleBrandChange}
          status={status}
          onStatusChange={handleStatusChange}
          minPrice={minPriceInput}
          maxPrice={maxPriceInput}
          onMinPriceChange={setMinPriceInput}
          onMaxPriceChange={setMaxPriceInput}
          priceError={priceError}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          optionsLoading={optionsLoading}
          optionsError={optionsError}
          onRetryOptions={retryOptions}
          onReset={resetFilters}
          total={total}
          isFetching={productsQuery.isFetching}
          hasActiveFilters={hasActiveFilters}
        />

        <ProductTable
          products={products}
          page={page}
          pageSize={pageSize}
          total={total}
          sortKey={sortKey}
          sortDirection={sortDirection}
          highlightedId={highlightedId}
          togglingId={togglingId}
          categoryNames={categoryNames}
          brandNames={brandNames}
          loading={productsQuery.isLoading}
          error={productsQuery.error}
          errorMessage={
            productsQuery.error ? errorMessage(productsQuery.error) : undefined
          }
          onRetry={() => void productsQuery.refetch()}
          emptyState={emptyState}
          onSort={handleSort}
          onPageChange={setPage}
          onEdit={openEdit}
          onOpenMedia={(product) =>
            router.push(`/admin/products/${product.productId}/media`)
          }
          onOpenOptions={(product) =>
            router.push(`/admin/products/${product.productId}/options`)
          }
          onOpenVariants={(product) =>
            router.push(`/admin/products/${product.productId}/variants`)
          }
          onDelete={setDeleteTarget}
          onToggleActive={(product) => void handleToggleActive(product)}
        />
      </div>

      <ProductFormModal
        open={Boolean(formState)}
        mode={formState?.mode ?? "create"}
        product={formState?.mode === "edit" ? formState.product : undefined}
        categories={categoryOptions}
        brands={brands}
        optionsLoading={optionsLoading}
        optionsError={optionsErrorMessage}
        submitting={createMutation.isPending || updateMutation.isPending}
        serverError={formError}
        onClose={closeForm}
        onSubmit={submitForm}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        categoryName={deleteTarget?.name ?? ""}
        entityLabel="sản phẩm"
        warning="Đây là xóa mềm. Sản phẩm có thể vẫn xuất hiện trong danh sách do API chưa lọc sản phẩm đã xóa."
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
