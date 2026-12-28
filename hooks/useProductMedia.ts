"use client";

import { useQuery } from "@tanstack/react-query";
import { productMediaService } from "@/services/product-media.service";
import { productMediaKeys } from "./product-media-query-keys";

export function useProductMedia(productId: number) {
  const validProductId = Number.isInteger(productId) && productId > 0;

  return useQuery({
    queryKey: productMediaKeys.list(productId),
    queryFn: ({ signal }) =>
      productMediaService.getProductMedia(productId, signal),
    enabled: validProductId,
    retry: false,
  });
}
