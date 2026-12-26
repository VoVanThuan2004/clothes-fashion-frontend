import { ApiError } from "@/lib/api/types";
import { getProductDetail } from "@/services/product.service";
import { ProductDetailResponse } from "@/types/product.type";
import { useQuery } from "@tanstack/react-query";

export function useProductDetail(productId: number) {
  return useQuery<ProductDetailResponse | null, ApiError>({
    queryKey: ["product-detail", productId],
    queryFn: () => getProductDetail(productId),

  });
}
