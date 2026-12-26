import type { Category } from "@/lib/api/types";

export type CategoryOption = {
  categoryId: number;
  categoryName: string;
  label: string;
  depth: number;
  hasChildren: boolean;
};

export function buildCategoryOptions(categories: Category[]): CategoryOption[] {
  const childrenByParent = new Map<number | null, Category[]>();

  for (const category of categories) {
    const children = childrenByParent.get(category.parentId) ?? [];
    children.push(category);
    childrenByParent.set(category.parentId, children);
  }

  const options: CategoryOption[] = [];
  const visited = new Set<number>();

  const walk = (parentId: number | null, depth: number) => {
    const children = childrenByParent.get(parentId) ?? [];

    for (const category of children) {
      if (visited.has(category.categoryId)) continue;
      visited.add(category.categoryId);

      options.push({
        categoryId: category.categoryId,
        categoryName: category.categoryName,
        label: `${"— ".repeat(depth)}${category.categoryName}`,
        depth,
        hasChildren: (childrenByParent.get(category.categoryId)?.length ?? 0) > 0,
      });

      walk(category.categoryId, depth + 1);
    }
  };

  walk(null, 0);

  for (const category of categories) {
    if (visited.has(category.categoryId)) continue;
    options.push({
      categoryId: category.categoryId,
      categoryName: category.categoryName,
      label: category.categoryName,
      depth: 0,
      hasChildren: false,
    });
  }

  return options;
}

export function buildCategoryNameMap(categories: Category[]) {
  const map = new Map<number, string>();

  for (const category of categories) {
    map.set(category.categoryId, category.categoryName);
  }

  return map;
}
