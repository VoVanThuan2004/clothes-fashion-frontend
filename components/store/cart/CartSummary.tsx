import type { CartResponse } from "@/types/cart.type";
import { formatCurrency } from "@/lib/utils/format-currency";

type CartSummaryProps = {
  cart: CartResponse;
};

export function CartSummary({ cart }: CartSummaryProps) {
  return (
    <aside
      aria-labelledby="cart-summary-title"
      className="rounded-card border border-black/[.06] bg-surface p-5 shadow-card lg:sticky lg:top-24"
    >
      <h2
        id="cart-summary-title"
        className="font-display text-lg font-extrabold text-ink"
      >
        Tóm tắt đơn hàng
      </h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-muted">Tạm tính</dt>
          <dd className="font-display text-lg font-extrabold text-ink">
            {formatCurrency(cart.totalPrice)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-text-muted">Số lượng</dt>
          <dd className="font-semibold text-ink">{cart.totalQuantity} món</dd>
        </div>
      </dl>

      <p className="mt-4 rounded-control bg-surface-muted px-3 py-2 text-xs leading-5 text-text-muted">
        Giá chỉ gồm sản phẩm. Chưa bao gồm phí vận chuyển và thuế.
      </p>

      <button
        type="button"
        disabled
        title="Chức năng thanh toán đang được phát triển"
        className="mt-4 w-full cursor-not-allowed rounded-control bg-primary px-5 py-3 font-display text-sm font-bold text-ink opacity-60"
      >
        Tiến hành thanh toán
      </button>
      <p className="mt-2 text-center text-xs font-medium text-text-muted">
        Chức năng thanh toán đang được phát triển.
      </p>
    </aside>
  );
}