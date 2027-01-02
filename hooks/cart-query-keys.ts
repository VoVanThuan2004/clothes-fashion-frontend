export const cartKeys = {
  all: ["cart"] as const,
  detail: (userId: number) => [...cartKeys.all, userId] as const,
  totalItems: (userId: number) =>
    [...cartKeys.all, "total-items", userId] as const,
};
