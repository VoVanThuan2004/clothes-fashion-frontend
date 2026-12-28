import type { Metadata } from "next";

import { ProductOptionPage } from "@/components/admin/products/options/ProductOptionPage";

export const metadata: Metadata = {
  title: "Options sản phẩm | VT Admin",
  description: "Quản lý option và option value của sản phẩm.",
};

export default function ProductOptionRoute() {
  return <ProductOptionPage />;
}
