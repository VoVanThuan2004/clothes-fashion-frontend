export const productOptionKeys = {
  all: ["admin-product-options"] as const,
  list: (productId: number) =>
    [...productOptionKeys.all, productId] as const,
};
