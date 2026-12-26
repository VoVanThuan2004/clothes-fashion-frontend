"use client";

import { useQuery } from "@tanstack/react-query";

import type { ProductListQuery } from "@/lib/api/types";
import { catalogService } from "@/services/catalog.service";

export function useProductList(query: ProductListQuery) {
  return useQuery({
    queryKey: ["products", "public", query],
    queryFn: ({ signal }) => catalogService.getProductList(query, signal),
    retry: false,
  });
}
