import type { Metadata } from "next";

import { CartPage } from "@/components/store/cart/CartPage";

export const metadata: Metadata = {
  title: "Giỏ hàng | VT Shop",
  description: "Quản lý sản phẩm, số lượng và tạm tính trong giỏ hàng tại VT Shop.",
};

export default function CartRoute() {
  return <CartPage />;
}