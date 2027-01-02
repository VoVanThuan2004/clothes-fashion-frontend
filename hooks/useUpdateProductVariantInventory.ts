"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import type { UpdateProductVariantInventoryInput } from "@/types/product-variant.type";
import { productVariantKeys } from "./product-variant-query-keys";

export function useUpdateProductVariantInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ variantId, payload }: UpdateProductVariantInventoryInput) =>
      productVariantService.updateProductVariantInventory(variantId, payload),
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
