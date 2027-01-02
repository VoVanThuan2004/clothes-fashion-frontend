"use client";

import { useQuery } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import { productVariantKeys } from "./product-variant-query-keys";

export function useProductVariants(productId: number) {
  const validProductId = Number.isInteger(productId) && productId > 0;

  return useQuery({
    queryKey: productVariantKeys.list(productId),
    queryFn: ({ signal }) =>
      productVariantService.getProductVariants(productId, signal),
    enabled: validProductId,
    retry: false,
  });
}
