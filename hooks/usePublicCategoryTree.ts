"use client";

import { useQuery } from "@tanstack/react-query";

import { catalogService } from "@/services/catalog.service";

export function usePublicCategoryTree() {
  return useQuery({
    queryKey: ["categories", "public", "tree"],
    queryFn: ({ signal }) => catalogService.getCategoryTree(signal),
    retry: false,
    staleTime: 5 * 60_000,
  });
}
