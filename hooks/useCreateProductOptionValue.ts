"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import type { CreateProductOptionValueInput } from "@/types/product-option.type";
import { productOptionKeys } from "./product-option-query-keys";

export function useCreateProductOptionValue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, optionId, payload }: CreateProductOptionValueInput) =>
      productOptionService.createProductOptionValue(productId, optionId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productOptionKeys.list(variables.productId),
      });
    },
  });
}
