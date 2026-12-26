"use client";

import { useQuery } from "@tanstack/react-query";
import { categoryService } from "@/services/category.service";

export function useAllCategories() {
  return useQuery({
    queryKey: ["categories", "all"],
    queryFn: categoryService.getAllCategories,
    staleTime: 60_000,
    retry: false,
  });
}
