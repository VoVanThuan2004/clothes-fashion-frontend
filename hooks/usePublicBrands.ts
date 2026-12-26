"use client";

import { useQuery } from "@tanstack/react-query";

import { catalogService } from "@/services/catalog.service";

export function usePublicBrands() {
  return useQuery({
    queryKey: ["brands", "public"],
    queryFn: ({ signal }) => catalogService.getBrands(signal),
    retry: false,
    staleTime: 5 * 60_000,
  });
}
