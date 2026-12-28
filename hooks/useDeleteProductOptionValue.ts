"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import type { DeleteProductOptionValueInput } from "@/types/product-option.type";
import { productOptionKeys } from "./product-option-query-keys";

export function useDeleteProductOptionValue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, optionId, valueId }: DeleteProductOptionValueInput) =>
      productOptionService.deleteProductOptionValue(productId, optionId, valueId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productOptionKeys.list(variables.productId),
      });
    },
  });
}
