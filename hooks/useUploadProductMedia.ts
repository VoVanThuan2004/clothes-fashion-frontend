"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { productMediaService } from "@/services/product-media.service";
import type { UploadProductMediaInput } from "@/types/product-media.type";
import { productMediaKeys } from "./product-media-query-keys";

export function useUploadProductMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ productId, file, mediaType, altText }: UploadProductMediaInput) =>
      productMediaService.uploadProductMedia(
        productId,
        file,
        mediaType,
        altText,
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: productMediaKeys.list(variables.productId),
      });
    },
  });
}
