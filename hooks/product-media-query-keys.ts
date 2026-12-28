export const productMediaKeys = {
  all: ["admin-product-media"] as const,
  list: (productId: number) =>
    [...productMediaKeys.all, productId] as const,
};
