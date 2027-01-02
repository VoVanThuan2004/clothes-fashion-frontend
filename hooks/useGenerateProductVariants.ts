"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import type { GenerateProductVariantsInput } from "@/types/product-variant.type";
import { productVariantKeys } from "./product-variant-query-keys";

export function useGenerateProductVariants() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, payload }: GenerateProductVariantsInput) =>
      productVariantService.generateProductVariants(productId, payload),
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
