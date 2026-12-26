"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ProductSearchParams } from "@/lib/api/types";
import { productService } from "@/services/product.service";

export function useProducts(params: ProductSearchParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => productService.getAdminProducts(params),
    placeholderData: keepPreviousData,
    retry: false,
  });
}
