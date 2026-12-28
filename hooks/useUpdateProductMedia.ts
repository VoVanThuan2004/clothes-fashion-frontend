"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productMediaService } from "@/services/product-media.service";
import type { UpdateProductMediaInput } from "@/types/product-media.type";
import { productMediaKeys } from "./product-media-query-keys";

export function useUpdateProductMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ mediaId, payload }: UpdateProductMediaInput) =>
      productMediaService.updateProductMedia(mediaId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productMediaKeys.list(variables.productId),
      });
    },
  });
}
