"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productVariantService } from "@/services/product-variant.service";
import type { AssignProductVariantMediaInput } from "@/types/product-variant.type";
import { productVariantKeys } from "./product-variant-query-keys";

export function useAssignProductVariantMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ variantId, payload }: AssignProductVariantMediaInput) =>
      productVariantService.assignProductVariantMedia(variantId, payload),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        productVariantKeys.media(variables.variantId),
        data,
      );
      void queryClient.invalidateQueries({
        queryKey: productVariantKeys.list(variables.productId),
      });
      void queryClient.invalidateQueries({
        queryKey: ["product-detail", variables.productId],
      });
    },
  });
}
