"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import type { CreateProductOptionInput } from "@/types/product-option.type";
import { productOptionKeys } from "./product-option-query-keys";

export function useCreateProductOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, payload }: CreateProductOptionInput) =>
      productOptionService.createProductOption(productId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productOptionKeys.list(variables.productId),
      });
    },
  });
}
