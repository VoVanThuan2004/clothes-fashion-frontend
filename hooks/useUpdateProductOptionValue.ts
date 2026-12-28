"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import type { UpdateProductOptionValueInput } from "@/types/product-option.type";
import { productOptionKeys } from "./product-option-query-keys";

export function useUpdateProductOptionValue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, optionId, valueId, payload }: UpdateProductOptionValueInput) =>
      productOptionService.updateProductOptionValue(productId, optionId, valueId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productOptionKeys.list(variables.productId),
      });
    },
  });
}
