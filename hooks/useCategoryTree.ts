"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { categoryService } from "@/services/category.service";

export const categoryQueryKey = (parentId: number | "root") => ["categories", parentId] as const;

export function useCategoryTree() {
  const queryClient = useQueryClient();
  const rootQuery = useQuery({ queryKey: categoryQueryKey("root"), queryFn: categoryService.getRootCategories, retry: false });

  const invalidateParent = async (parentId: number | null) => {
    await queryClient.invalidateQueries({ queryKey: categoryQueryKey(parentId ?? "root") });
  };

  const invalidateParents = async (parentIds: Array<number | null>) => {
    const uniqueIds = [...new Set(parentIds)];
    await Promise.all(uniqueIds.map(invalidateParent));
  };

  const getLoadedCategories = () => {
    const queries = queryClient.getQueriesData<NonNullable<typeof rootQuery.data>>({ queryKey: ["categories"] });
    return queries.flatMap(([, data]) => data ?? []);
  };

  return { rootQuery, invalidateParent, invalidateParents, getLoadedCategories };
}

export function useCategoryChildren(categoryId: number, expanded: boolean) {
  return useQuery({ queryKey: categoryQueryKey(categoryId), queryFn: () => categoryService.getCategoryChildren(categoryId), enabled: expanded, retry: false });
}
