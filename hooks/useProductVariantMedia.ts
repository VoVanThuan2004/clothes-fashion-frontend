"use client";

import { useQuery } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import { productVariantKeys } from "./product-variant-query-keys";

export function useProductVariantMedia(variantId: number) {
  const validVariantId = Number.isInteger(variantId) && variantId > 0;

  return useQuery({
    queryKey: productVariantKeys.media(variantId),
    queryFn: ({ signal }) =>
      productVariantService.getProductVariantMedia(variantId, signal),
    enabled: validVariantId,
    retry: false,
  });
}
