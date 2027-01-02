"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import type { DeleteProductVariantInput } from "@/types/product-variant.type";
import { productVariantKeys } from "./product-variant-query-keys";

export function useDeleteProductVariant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ variantId }: DeleteProductVariantInput) =>
      productVariantService.deleteProductVariant(variantId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productVariantKeys.list(variables.productId),
      });
      void queryClient.invalidateQueries({
        queryKey: ["product-detail", variables.productId],
      });
    },
  });
}
