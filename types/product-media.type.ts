export type ProductMedia = {
  mediaId: number;
  productId: number;
  url: string;
  mediaType: string;
  altText: string | null;
  position: number;
  featured: boolean;
};

export type ProductMediaUpdateRequest = {
  altText?: string;
  position?: number;
  isFeatured?: boolean;
};

export type UploadProductMediaInput = {
  productId: number;
  file: File;
  mediaType?: "IMAGE";
  altText?: string;
};

export type UpdateProductMediaInput = {
  productId: number;
  mediaId: number;
  payload: ProductMediaUpdateRequest;
};

export type DeleteProductMediaInput = {
  productId: number;
  mediaId: number;
};
