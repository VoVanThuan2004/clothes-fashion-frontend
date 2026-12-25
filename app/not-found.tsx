import type { Metadata } from "next";

import { NotFoundContent } from "@/components/layout/NotFoundContent";

export const metadata: Metadata = {
  title: "Không tìm thấy trang | VT Shop",
  description: "Trang bạn đang tìm không tồn tại tại VT Shop.",
};

export default function NotFound() {
  return <NotFoundContent />;
}
