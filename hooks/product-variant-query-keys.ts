export const productVariantKeys = {
  all: ["admin-product-variants"] as const,
  list: (productId: number) =>
    [...productVariantKeys.all, productId] as const,
  media: (variantId: number) =>
    [...productVariantKeys.all, "media", variantId] as const,
};
