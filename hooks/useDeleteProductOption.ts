"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import type { DeleteProductOptionInput } from "@/types/product-option.type";
import { productOptionKeys } from "./product-option-query-keys";

export function useDeleteProductOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, optionId }: DeleteProductOptionInput) =>
      productOptionService.deleteProductOption(productId, optionId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productOptionKeys.list(variables.productId),
      });
    },
  });
}
