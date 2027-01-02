"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import type { RemoveProductVariantMediaInput } from "@/types/product-variant.type";
import { productVariantKeys } from "./product-variant-query-keys";

export function useRemoveProductVariantMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ variantId, mediaId }: RemoveProductVariantMediaInput) =>
      productVariantService.deleteProductVariantMedia(variantId, mediaId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productVariantKeys.media(variables.variantId),
      });
      void queryClient.invalidateQueries({
        queryKey: productVariantKeys.list(variables.productId),
      });
      void queryClient.invalidateQueries({
        queryKey: ["product-detail", variables.productId],
      });
    },
  });
}
