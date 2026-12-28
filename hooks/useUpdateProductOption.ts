"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productOptionService } from "@/services/product-option.service";
import type { UpdateProductOptionInput } from "@/types/product-option.type";
import { productOptionKeys } from "./product-option-query-keys";

export function useUpdateProductOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, optionId, payload }: UpdateProductOptionInput) =>
      productOptionService.updateProductOption(productId, optionId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productOptionKeys.list(variables.productId),
      });
    },
  });
}
