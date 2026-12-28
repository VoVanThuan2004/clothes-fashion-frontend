"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productMediaService } from "@/services/product-media.service";
import type { DeleteProductMediaInput } from "@/types/product-media.type";
import { productMediaKeys } from "./product-media-query-keys";

export function useDeleteProductMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ mediaId }: DeleteProductMediaInput) =>
      productMediaService.deleteProductMedia(mediaId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productMediaKeys.list(variables.productId),
      });
    },
  });
}
