"use client";

import { useProductDetail } from "@/hooks/useProductDetail";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useAddToWishlist } from "@/hooks/useAddToWishlist";
import { useRemoveFromWishlist } from "@/hooks/useRemoveFromWishlist";
import { useWishlistCheck } from "@/hooks/useWishlistCheck";
import { useOpenLogin } from "@/components/auth/LoginModalContext";
import { formatCurrency } from "@/lib/utils/format-currency";
import { notify } from "@/lib/notification";
import { useAuthStore } from "@/stores/auth-store";
import { ProductDetailMediaResponse } from "@/types/product.type";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import NotFound from "./not-found";
import {
  AlertTriangle,
  AlertTriangleIcon,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImageOff,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Truck,
  Undo2,
} from "lucide-react";

const MAX_QTY = 99;
const YELLOW = "bg-[#FFD400] hover:bg-[#F2C800] text-black";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params.id);
  const isLoggedIn = useAuthStore((state) => state.user?.isLoggedIn === true);
  const wishlistCheckQuery = useWishlistCheck(productId, isLoggedIn);
  const addWishlistMutation = useAddToWishlist();
  const removeWishlistMutation = useRemoveFromWishlist();
  const addToCartMutation = useAddToCart();
  const openLogin = useOpenLogin();
  const router = useRouter();

  // Gọi hook api lấy product detail
  const {
    data: product,
    isPending: isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useProductDetail(productId);

  // Người dùng đã chọn: optionId -> optionValueId (phần chưa chọn lấy từ variant mặc định)
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  const isWishlisted = wishlistCheckQuery.data === true;
  const isWishlistMutating =
    addWishlistMutation.isPending || removeWishlistMutation.isPending;
  const isWishlistDisabled =
    wishlistCheckQuery.isPending ||
    wishlistCheckQuery.isError ||
    isWishlistMutating ||
    !Number.isInteger(productId) ||
    productId <= 0;

  const handleWishlistToggle = () => {
    if (!isLoggedIn || isWishlistDisabled) return;

    const mutation = isWishlisted
      ? removeWishlistMutation
      : addWishlistMutation;

    mutation.mutate(productId, {
      onError: (error) => {
        notify.error(error instanceof Error ? error.message : "Có lỗi xảy ra.");
      },
    });
  };

  /* ---------- Dữ liệu dẫn xuất ---------- */
  const variants = useMemo(() => product?.variants ?? [], [product]);
  const options = useMemo(() => product?.options ?? [], [product]);

  const defaultVariant = useMemo(
    () =>
      variants.find((v) => v.productVariantId === product?.defaultVariantId) ??
      variants[0] ??
      null,
    [variants, product],
  );

  // Lựa chọn hiện tại cho từng option
  const selection = useMemo(() => {
    const result: Record<number, number | undefined> = {};
    options.forEach((opt) => {
      result[opt.optionId] =
        picked[opt.optionId] ??
        defaultVariant?.optionValues.find((ov) => ov.optionId === opt.optionId)
          ?.optionValueId;
    });
    return result;
  }, [options, picked, defaultVariant]);

  // Tìm variant khớp một tập optionValueId (không phụ thuộc thứ tự)
  const findVariant = (valueIds: (number | undefined)[]) => {
    if (variants.length === 0) return undefined;
    if (valueIds.some((id) => id === undefined)) return undefined;
    const set = new Set(valueIds as number[]);
    return variants.find(
      (v) =>
        v.optionValues.length === set.size &&
        v.optionValues.every((ov) => set.has(ov.optionValueId)),
    );
  };

  const variant =
    options.length === 0
      ? (defaultVariant ?? undefined)
      : findVariant(options.map((o) => selection[o.optionId]));

  const noVariants = variants.length === 0;
  const invalidCombo = !noVariants && !variant;

  const stock = variant?.inventoryQuantity ?? 0;
  const outOfStock = !!variant && !variant.inStock;
  const priceUnknown = !!variant && !(variant.sellingPrice > 0);
  const hasDiscount =
    !!variant && !priceUnknown && variant.originalPrice > variant.sellingPrice;
  const percentOff = hasDiscount
    ? Math.round((1 - variant!.sellingPrice / variant!.originalPrice) * 100)
    : 0;
  const canBuy = !!variant && variant.inStock && !priceUnknown;
  const maxQty = Math.max(1, Math.min(stock, MAX_QTY));
  const addLabel = addToCartMutation.isPending
    ? "Đang thêm..."
    : !canBuy
      ? outOfStock
        ? "Hết hàng"
        : "Không thể thêm"
      : "Thêm vào giỏ hàng";

  const handleAdd = async (buyNow: boolean) => {
    if (!variant || !canBuy || addToCartMutation.isPending) return;

    if (!isLoggedIn) {
      openLogin();
      return;
    }

    setFeedback(null);

    try {
      await addToCartMutation.mutateAsync({
        productVariantId: variant.productVariantId,
        quantity,
      });

      if (buyNow) {
        router.push("/cart");
        return;
      }

      setFeedback({ type: "ok", text: "Đã thêm sản phẩm vào giỏ hàng" });
    } catch (error) {
      setFeedback({
        type: "err",
        text:
          error instanceof Error
            ? error.message
            : "Không thể thêm sản phẩm vào giỏ hàng.",
      });
    }
  };

  // Gallery: variant.media -> product.media -> imagePath -> placeholder
  const gallery = useMemo<ProductDetailMediaResponse[]>(() => {
    if (!product) return [];
    if (variant?.media?.length) return variant.media;
    if (product.media?.length) return product.media;
    if (product.imagePath) {
      return [
        {
          mediaId: 0,
          url: product.imagePath,
          mediaType: "IMAGE",
          altText: product.name,
          position: 0,
          featured: true,
        },
      ];
    }
    return [];
  }, [product, variant]);

  //   /* ---------- Hiệu ứng phụ ---------- */
  //   useEffect(() => {
  //     setQuantity(1);
  //     setFeedback(null);
  //   }, [variant?.productVariantId]);

  //   // Gallery đổi (đổi màu) -> về ảnh đầu
  //   useEffect(() => {
  //     setActiveImg(0);
  //     sliderRef.current?.scrollTo({ left: 0 });
  //   }, [galleryKey]);

  const goTo = (i: number) => {
    const el = sliderRef.current;
    if (!el || gallery.length === 0) return;
    const next = (i + gallery.length) % gallery.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setActiveImg(next);
  };

  const onSliderScroll = () => {
    const el = sliderRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== activeImg) setActiveImg(i);
  };

  /* ---------- Thêm vào giỏ ---------- */
  //   const addMutation = useMutation({ mutationFn: addToCartRequest });

  //   const handleAdd = async (buyNow: boolean) => {
  //     if (!variant || !canBuy || addMutation.isPending) return;
  //     setFeedback(null);
  //     try {
  //       await addMutation.mutateAsync({
  //         productVariantId: variant.productVariantId,
  //         quantity,
  //       });
  //       if (buyNow) router.push("/cart");
  //       else setFeedback({ type: "ok", text: "Đã thêm sản phẩm vào giỏ hàng" });
  //     } catch (e) {
  //       if (e instanceof ApiError && e.status === 401) {
  //         router.push(`/login?redirect=/store/product/${productId}`);
  //         return;
  //       }
  //       setFeedback({
  //         type: "err",
  //         text: e instanceof Error ? e.message : "Có lỗi xảy ra",
  //       });
  //     }
  //   };

  /* ---------- Loading ---------- */
  if (isLoading) {
    return (
      <main className="mx-auto max-w-[1280px] px-4 py-8 md:px-8">
        <div className="mb-6 h-4 w-72 animate-pulse rounded bg-neutral-200" />
        <div className="grid gap-8 md:grid-cols-[55fr_45fr] md:gap-12">
          <div className="flex gap-3">
            <div className="hidden w-20 flex-col gap-3 md:flex">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-xl bg-neutral-200"
                />
              ))}
            </div>
            <div className="aspect-square flex-1 animate-pulse rounded-2xl bg-neutral-200" />
          </div>
          <div className="space-y-5">
            <div className="h-4 w-32 animate-pulse rounded bg-neutral-200" />
            <div className="h-9 w-4/5 animate-pulse rounded bg-neutral-200" />
            <div className="h-8 w-40 animate-pulse rounded bg-neutral-200" />
            <div className="h-8 w-56 animate-pulse rounded bg-neutral-200" />
            <div className="h-10 w-72 animate-pulse rounded bg-neutral-200" />
            <div className="flex gap-3">
              <div className="h-12 flex-1 animate-pulse rounded-xl bg-neutral-200" />
              <div className="h-12 flex-1 animate-pulse rounded-xl bg-neutral-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- 404 ---------- */
  if (isError && error.code === 404) {
    return <NotFound />;
  }

  /* ---------- 500 / lỗi khác ---------- */
  if (error || !product) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertTriangleIcon className="h-12 w-12" strokeWidth={1.5} />
        </div>
        <h1 className="text-xl font-bold uppercase tracking-wide">
          Không thể tải thông tin sản phẩm
        </h1>
        <p className="mt-2 text-neutral-500">
          Đã có lỗi xảy ra, vui lòng thử lại.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className={`mt-8 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold uppercase disabled:opacity-60 ${YELLOW}`}
        >
          <RotateCcw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Thử lại
        </button>
      </main>
    );
  }

  /* ---------- Giao diện chính ---------- */
  const description = product.description?.trim();
  const brandName = product?.brandName;
  const categoryName = product?.categoryName;
  const priceLabel = noVariants
    ? "—"
    : priceUnknown
      ? "Liên hệ"
      : formatCurrency(variant ? variant.sellingPrice : product.price);

  return (
    <main className="mx-auto max-w-[1280px] px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-8">
      {/* 1. Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-neutral-500">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/" className="hover:text-black">
              Trang chủ
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href="/products" className="hover:text-black">
              Sản phẩm
            </Link>
          </li>
          {categoryName && (
            <>
              <li aria-hidden>/</li>
              <li>{categoryName}</li>
            </>
          )}
          <li aria-hidden>/</li>
          <li aria-current="page" className="font-medium text-black">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* 2. Hai cột */}
      <section className="grid gap-8 md:grid-cols-[55fr_45fr] md:gap-12">
        {/* ===== Gallery ===== */}
        <div className="flex gap-3">
          {gallery.length > 1 && (
            <div className="hidden max-h-[640px] w-20 shrink-0 flex-col gap-3 overflow-y-auto md:flex">
              {gallery.map((m, i) => (
                <button
                  key={m.mediaId}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Xem ảnh ${i + 1}`}
                  className={`aspect-square overflow-hidden rounded-xl border-2 transition ${
                    i === activeImg
                      ? "border-[#FFD400]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative min-w-0 flex-1">
            {gallery.length === 0 ? (
              <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl bg-neutral-100 text-neutral-400">
                <ImageOff className="h-12 w-12" strokeWidth={1.25} />
                <span className="text-sm">Chưa có hình ảnh</span>
              </div>
            ) : (
              <>
                <div
                  ref={sliderRef}
                  onScroll={onSliderScroll}
                  className="flex aspect-square snap-x snap-mandatory overflow-x-auto rounded-2xl bg-neutral-100 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {gallery.map((m, i) => (
                    <div
                      key={m.mediaId}
                      className="group h-full w-full shrink-0 snap-center overflow-hidden"
                      onMouseMove={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        setZoomOrigin(
                          `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`,
                        );
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={m.url}
                        alt={m.altText ?? `${product.name} - ảnh ${i + 1}`}
                        draggable={false}
                        loading={i === 0 ? "eager" : "lazy"}
                        style={{ transformOrigin: zoomOrigin }}
                        className="h-full w-full object-cover transition-transform duration-200 md:group-hover:scale-150"
                      />
                    </div>
                  ))}
                </div>

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => goTo(activeImg - 1)}
                      aria-label="Ảnh trước"
                      className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white md:flex"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(activeImg + 1)}
                      aria-label="Ảnh sau"
                      className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white md:flex"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white md:bottom-3 md:top-auto">
                      {activeImg + 1} / {gallery.length}
                    </span>
                    <div className="mt-3 flex justify-center gap-1.5 md:hidden">
                      {gallery.map((m, i) => (
                        <span
                          key={m.mediaId}
                          className={`h-1.5 rounded-full transition-all ${
                            i === activeImg
                              ? "w-5 bg-black"
                              : "w-1.5 bg-neutral-300"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* ===== Thông tin (sticky desktop) ===== */}
        <div className="md:sticky md:top-24 md:self-start">
          {brandName && (
            <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              {brandName}
            </p>
          )}
          <div className="mt-1 flex items-start gap-3">
            <h1 className="min-w-0 flex-1 text-2xl font-extrabold uppercase leading-tight md:text-3xl">
              {product.name}
            </h1>
            {isLoggedIn && (
              <button
                type="button"
                aria-label={
                  isWishlisted
                    ? "Xóa sản phẩm khỏi yêu thích"
                    : "Thêm sản phẩm vào yêu thích"
                }
                aria-pressed={isWishlisted}
                aria-busy={wishlistCheckQuery.isPending || isWishlistMutating}
                title={
                  isWishlisted
                    ? "Xóa sản phẩm khỏi yêu thích"
                    : "Thêm sản phẩm vào yêu thích"
                }
                disabled={isWishlistDisabled}
                onClick={handleWishlistToggle}
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isWishlisted
                    ? "border-[#FFD400] bg-[#FFD400] text-black"
                    : "border-neutral-200 text-neutral-700 hover:border-[#FFD400] hover:bg-[#FFF8D6] hover:text-black"
                }`}
              >
                <Heart
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill={isWishlisted ? "currentColor" : "none"}
                  strokeWidth={1.8}
                />
              </button>
            )}
          </div>
          {categoryName && (
            <span className="mt-3 inline-block rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-600">
              {categoryName}
            </span>
          )}

          {/* Giá */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span
              className={`text-3xl font-extrabold ${noVariants ? "text-neutral-300" : ""}`}
            >
              {priceLabel}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-neutral-400 line-through">
                  {formatCurrency(variant!.originalPrice)}
                </span>
                <span className="rounded-md bg-[#FFD400] px-2 py-0.5 text-xs font-bold">
                  -{percentOff}%
                </span>
              </>
            )}
          </div>

          {noVariants ? (
            <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-4 text-sm text-neutral-600">
              <p className="font-semibold text-black">Chưa có biến thể</p>
              <p>Sản phẩm tạm hết hàng.</p>
            </div>
          ) : (
            <>
              {/* Option groups: render động theo API (Màu sắc, Kích thước, ...) */}
              {options.map((opt) => {
                const selectedValue = opt.values.find(
                  (v) => v.optionValueId === selection[opt.optionId],
                );
                return (
                  <div key={opt.optionId} className="mt-6">
                    <p className="mb-3 text-sm font-semibold">
                      {opt.name}
                      {selectedValue && (
                        <>
                          :{" "}
                          <span className="font-normal text-neutral-600">
                            {selectedValue.value}
                          </span>
                        </>
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {opt.values.map((val) => {
                        const active =
                          val.optionValueId === selection[opt.optionId];
                        // Giữ nguyên các option khác, chỉ thay value này -> có variant & còn hàng không?
                        const candidate = findVariant(
                          options.map((o) =>
                            o.optionId === opt.optionId
                              ? val.optionValueId
                              : selection[o.optionId],
                          ),
                        );
                        const unavailable = !candidate || !candidate.inStock;

                        if (val.hexCode) {
                          return (
                            <button
                              key={val.optionValueId}
                              type="button"
                              title={val.value}
                              aria-label={val.value}
                              aria-pressed={active}
                              onClick={() =>
                                setPicked((p) => ({
                                  ...p,
                                  [opt.optionId]: val.optionValueId,
                                }))
                              }
                              className={`h-9 w-9 rounded-full border border-black/15 ring-offset-2 transition ${
                                active
                                  ? "ring-2 ring-[#FFD400]"
                                  : "hover:ring-2 hover:ring-neutral-300"
                              } ${unavailable && !active ? "opacity-40" : ""}`}
                              style={{ backgroundColor: val.hexCode }}
                            />
                          );
                        }

                        return (
                          <button
                            key={val.optionValueId}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setPicked((p) => ({
                                ...p,
                                [opt.optionId]: val.optionValueId,
                              }))
                            }
                            className={`min-w-12 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                              active
                                ? "border-black bg-black text-white"
                                : unavailable
                                  ? "border-neutral-200 text-neutral-400 line-through opacity-60 hover:opacity-100"
                                  : "border-neutral-300 hover:border-black"
                            }`}
                          >
                            {val.value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Tình trạng */}
              <div className="mt-5 min-h-6 text-sm">
                {invalidCombo ? (
                  <p className="flex items-center gap-2 font-medium text-amber-600">
                    <AlertTriangle className="h-4 w-4" />
                    Tổ hợp lựa chọn không khả dụng
                  </p>
                ) : outOfStock ? (
                  <p className="flex items-center gap-2 font-medium">
                    <span className="h-2 w-2 rounded-full bg-red-500" /> Hết
                    hàng
                  </p>
                ) : (
                  <p className="flex items-center gap-2 font-medium">
                    <span className="h-2 w-2 rounded-full bg-green-500" /> Còn{" "}
                    {stock} sản phẩm
                  </p>
                )}
              </div>

              {variant?.sku && (
                <p className="mt-1 text-xs text-neutral-400">
                  Mã SKU: {variant.sku}
                </p>
              )}

              {/* Số lượng */}
              <div className="mt-6 flex items-center gap-4">
                <span className="text-sm font-semibold">Số lượng</span>
                <div
                  className={`inline-flex items-center rounded-xl border border-neutral-300 ${!canBuy ? "opacity-50" : ""}`}
                >
                  <button
                    type="button"
                    aria-label="Giảm số lượng"
                    disabled={!canBuy || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center disabled:cursor-not-allowed disabled:text-neutral-300"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    className="w-10 text-center font-semibold"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Tăng số lượng"
                    disabled={!canBuy || quantity >= maxQty}
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="flex h-11 w-11 items-center justify-center disabled:cursor-not-allowed disabled:text-neutral-300"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Nút hành động (desktop) */}
          <div className="mt-6 hidden gap-3 md:flex">
            {priceUnknown ? (
              <Link
                href="/contact"
                className={`flex h-12 flex-1 items-center justify-center rounded-xl text-sm font-bold uppercase ${YELLOW}`}
              >
                Liên hệ
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void handleAdd(false)}
                  disabled={!canBuy || addToCartMutation.isPending}
                  className={`h-12 flex-1 rounded-xl text-sm font-bold uppercase transition disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 ${YELLOW}`}
                >
                  {addLabel}
                </button>
                <button
                  type="button"
                  onClick={() => void handleAdd(true)}
                  disabled={!canBuy || addToCartMutation.isPending}
                  className="h-12 flex-1 rounded-xl border-2 border-black text-sm font-bold uppercase transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400 disabled:hover:bg-transparent"
                >
                  {addToCartMutation.isPending ? "Đang thêm..." : "Mua ngay"}
                </button>
              </>
            )}
          </div>

          {feedback && (
            <p
              role="status"
              className={`mt-3 text-sm font-medium ${feedback.type === "ok" ? "text-green-600" : "text-red-600"}`}
            >
              {feedback.text}
            </p>
          )}

          {/* Chính sách */}
          <ul className="mt-6 grid grid-cols-3 gap-2 border-t border-neutral-200 pt-5 text-center text-xs text-neutral-600">
            {[
              { icon: Undo2, text: "Đổi trả trong 7 ngày" },
              { icon: Truck, text: "Giao hàng toàn quốc" },
              { icon: ShieldCheck, text: "Thanh toán an toàn" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex flex-col items-center gap-2">
                <Icon className="h-5 w-5 text-black" strokeWidth={1.5} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Mô tả */}
      {description && (
        <section className="mt-14 border-t border-neutral-200 pt-10">
          <h2 className="text-xl font-extrabold uppercase tracking-wide">
            Mô tả sản phẩm
          </h2>
          <p className="mt-5 max-w-3xl whitespace-pre-line leading-relaxed text-neutral-700">
            {description}
          </p>

          {(brandName || categoryName || variant?.sku) && (
            <dl className="mt-8 max-w-xl divide-y divide-neutral-200 rounded-xl border border-neutral-200 text-sm">
              {brandName && (
                <div className="flex px-4 py-3">
                  <dt className="w-40 text-neutral-500">Thương hiệu</dt>
                  <dd className="font-medium">{brandName}</dd>
                </div>
              )}
              {categoryName && (
                <div className="flex px-4 py-3">
                  <dt className="w-40 text-neutral-500">Danh mục</dt>
                  <dd className="font-medium">{categoryName}</dd>
                </div>
              )}
              {variant?.sku && (
                <div className="flex px-4 py-3">
                  <dt className="w-40 text-neutral-500">Mã SKU</dt>
                  <dd className="font-medium">{variant.sku}</dd>
                </div>
              )}
            </dl>
          )}
        </section>
      )}

      {/* Thanh cố định đáy (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-neutral-200 bg-white px-4 py-3 md:hidden">
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold leading-tight">
            {priceLabel}
          </p>
          {hasDiscount && (
            <p className="text-xs text-neutral-400 line-through">
              {formatCurrency(variant!.originalPrice)}
            </p>
          )}
        </div>
        {priceUnknown ? (
          <Link
            href="/contact"
            className={`flex h-12 flex-1 items-center justify-center rounded-xl text-sm font-bold uppercase ${YELLOW}`}
          >
            Liên hệ
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => void handleAdd(false)}
            disabled={!canBuy || addToCartMutation.isPending}
            className={`h-12 flex-1 rounded-xl text-sm font-bold uppercase disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 ${YELLOW}`}
          >
            {addLabel}
          </button>
        )}
      </div>
    </main>
  );
}
