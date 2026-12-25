import { NotFoundContent } from "@/components/layout/NotFoundContent";

export default function NotFound() {
  return (
    <NotFoundContent
      title="Không tìm thấy sản phẩm"
      description="Sản phẩm này có thể đã bị gỡ hoặc đường dẫn không còn chính xác. Hãy quay lại danh sách sản phẩm để tiếp tục mua sắm."
      primaryHref="/products"
      primaryLabel="Xem danh sách sản phẩm"
    />
  );
}
