import type { Metadata } from "next";

import { ProductMediaPage } from "@/components/admin/products/media/ProductMediaPage";

export const metadata: Metadata = {
  title: "Media sản phẩm | VT Admin",
  description: "Quản lý hình ảnh dùng chung của sản phẩm.",
};

export default function ProductMediaRoute() {
  return <ProductMediaPage />;
}
