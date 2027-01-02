"use client";

import { useState } from "react";
import { ImageOff, Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { Popconfirm } from "antd";

import { notify } from "@/lib/notification";
import { formatCurrency } from "@/lib/utils/format-currency";
import type { CartItemResponse } from "@/types/cart.type";
import { useRemoveCartItem } from "@/hooks/useRemoveCartItem";
import { useUpdateCartQuantity } from "@/hooks/useUpdateCartQuantity";

const MAX_QUANTITY = 99;

type CartItemRowProps = {
  item: CartItemResponse;
};

export function CartItemRow({ item }: CartItemRowProps) {
  const updateMutation = useUpdateCartQuantity();
  const removeMutation = useRemoveCartItem();
  const [draft, setDraft] = useState(String(item.quantity));
  const [imageFailed, setImageFailed] = useState(false);

  const isUpdatePending =
    updateMutation.isPending &&
    updateMutation.variables?.cartItemId === item.cartItemId;
  const isRemovePending =
    removeMutation.isPending && removeMutation.variables === item.cartItemId;

  const updateQuantity = (quantity: number) => {
    if (isUpdatePending) return;

    if (quantity === item.quantity) {
      setDraft(String(item.quantity));
      return;
    }

    setDraft(String(quantity));
    updateMutation.mutate(
      { cartItemId: item.cartItemId, quantity },
      {
        onSuccess: (data) => {
          const updatedItem = data.items.find(
            (cartItem) => cartItem.cartItemId === item.cartItemId,
          );
          setDraft(String(updatedItem?.quantity ?? quantity));
        },
        onError: (error) => {
          setDraft(String(item.quantity));

          if (error.code === 404) {
            notify.info("Sản phẩm không còn trong giỏ hàng.");
            return;
          }

          notify.error(
            error instanceof Error
              ? error.message
              : "Không thể cập nhật số lượng.",
          );
        },
      },
    );
  };

  const changeQuantity = (delta: number) => {
    const parsed = Number(draft);

    if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_QUANTITY) {
      setDraft(String(item.quantity));
      notify.error("Số lượng phải từ 1 đến 99.");
      return;
    }

    updateQuantity(
      Math.min(MAX_QUANTITY, Math.max(1, parsed + delta)),
    );
  };

  const commitQuantity = () => {
    const next = Number(draft);

    if (!Number.isInteger(next) || next < 1 || next > MAX_QUANTITY) {
      setDraft(String(item.quantity));
      notify.error("Số lượng phải từ 1 đến 99.");
      return;
    }

    updateQuantity(next);
  };

  const handleRemove = () => {
    removeMutation.mutate(item.cartItemId, {
      onSuccess: () => {
        notify.success("Đã xóa sản phẩm khỏi giỏ hàng.");
      },
      onError: (error) => {
        if (error.code === 404) {
          notify.info("Sản phẩm không còn trong giỏ hàng.");
          return;
        }

        notify.error(
          error instanceof Error
            ? error.message
            : "Không thể xóa sản phẩm.",
        );
      },
    });
  };

  const hasImage = Boolean(item.productImage) && !imageFailed;

  return (
    <article className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-start gap-3 p-4 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-5 sm:p-5">
      <div className="h-24 w-20 overflow-hidden rounded-xl bg-surface-muted sm:h-28 sm:w-24">
        {hasImage ? (
          // Cart API returns a runtime CDN URL for the product image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.productImage ?? undefined}
            alt={item.productVariantName ?? "Sản phẩm"}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-text-muted">
            <ImageOff className="h-6 w-6" strokeWidth={1.5} />
            <span className="text-[10px]">Chưa có ảnh</span>
          </div>
        )}
      </div>

      <div className="min-w-0">
        <p className="line-clamp-2 font-display text-sm font-bold text-ink sm:text-base">
          {item.productVariantName ?? "Sản phẩm"}
        </p>
        <p className="mt-1 text-xs text-text-muted sm:text-sm">
          Đơn giá: {formatCurrency(item.productPrice)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-neutral-300 bg-surface">
            <button
              type="button"
              aria-label="Giảm số lượng"
              disabled={isUpdatePending || item.quantity <= 1}
              onClick={() => changeQuantity(-1)}
              onMouseDown={(event) => event.preventDefault()}
              className="flex h-9 w-9 items-center justify-center rounded-l-xl text-ink transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label="Số lượng sản phẩm"
              value={draft}
              disabled={isUpdatePending}
              onChange={(event) =>
                setDraft(event.target.value.replace(/\D/g, ""))
              }
              onBlur={commitQuantity}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.currentTarget.blur();
                }
              }}
              className="h-9 w-12 border-x border-neutral-200 text-center text-sm font-semibold tabular-nums outline-none focus:z-10 focus:ring-2 focus:ring-primary/50 disabled:bg-surface-muted"
            />
            <button
              type="button"
              aria-label="Tăng số lượng"
              disabled={isUpdatePending || item.quantity >= MAX_QUANTITY}
              onClick={() => changeQuantity(1)}
              onMouseDown={(event) => event.preventDefault()}
              className="flex h-9 w-9 items-center justify-center rounded-r-xl text-ink transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:text-neutral-300"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs font-medium text-text-muted">Số lượng</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <p className="whitespace-nowrap font-display text-base font-bold text-ink sm:text-lg">
          {formatCurrency(item.productPrice * item.quantity)}
        </p>
        <Popconfirm
          title="Xóa sản phẩm này?"
          description="Bạn có chắc chắn muốn xóa khỏi giỏ hàng?"
          okText="Xóa"
          cancelText="Hủy"
          disabled={isRemovePending}
          onConfirm={handleRemove}
        >
          <button
            type="button"
            aria-label={`Xóa ${item.productVariantName ?? "sản phẩm"} khỏi giỏ hàng`}
            disabled={isRemovePending}
            className="grid h-9 w-9 place-items-center rounded-full text-text-muted transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRemovePending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </button>
        </Popconfirm>
      </div>
    </article>
  );
}