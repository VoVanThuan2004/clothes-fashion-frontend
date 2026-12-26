import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductListPage } from "@/components/store/products/ProductListPage";
import { ProductListPageSkeleton } from "@/components/store/products/ProductListPageSkeleton";

export const metadata: Metadata = {
  title: "Sản phẩm | VT Shop",
  description:
    "Khám phá các thiết kế streetwear mới nhất tại VT Shop và chọn cho mình phong cách riêng.",
};

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductListPageSkeleton />}>
      <ProductListPage />
    </Suspense>
  );
}
