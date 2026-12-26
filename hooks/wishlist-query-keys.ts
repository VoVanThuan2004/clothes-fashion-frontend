export const wishlistKeys = {
  all: ["wishlist"] as const,
  lists: () => [...wishlistKeys.all, "list"] as const,
  list: (size: number) => [...wishlistKeys.lists(), size] as const,
  checks: () => [...wishlistKeys.all, "check"] as const,
  check: (productId: number) =>
    [...wishlistKeys.checks(), productId] as const,
};
