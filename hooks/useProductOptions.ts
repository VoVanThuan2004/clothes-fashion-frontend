"use client";

import { useQuery } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import { productOptionKeys } from "./product-option-query-keys";

export function useProductOptions(productId: number) {
  const validProductId = Number.isInteger(productId) && productId > 0;

  return useQuery({
    queryKey: productOptionKeys.list(productId),
    queryFn: ({ signal }) =>
      productOptionService.getProductOptions(productId, signal),
    enabled: validProductId,
    retry: false,
  });
}
