import type { Metadata } from "next";

import { ProductVariantPage } from "@/components/admin/products/variants/ProductVariantPage";

export const metadata: Metadata = {
  title: "Variants sản phẩm | VT Admin",
  description: "Quản lý các biến thể của sản phẩm.",
};

export default function ProductVariantRoute() {
  return <ProductVariantPage />;
}
