import type { Metadata } from "next";

import { WishlistPage } from "@/components/store/wishlist/WishlistPage";

export const metadata: Metadata = {
  title: "Danh sách yêu thích | VT Shop",
  description: "Các sản phẩm bạn đã lưu vào danh sách yêu thích tại VT Shop.",
};

export default function WishListsPage() {
  return <WishlistPage />;
}
