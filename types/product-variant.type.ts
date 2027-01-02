import type { ProductMedia } from "./product-media.type";

export type ProductVariantOptionValue = {
  optionValueId: number;
  value: string;
  hexCode: string | null;
  position: number;
};

export type LegacyVariantImage = {
  imageId: number;
  url: string;
  publicId: string | null;
  position: number;
  primary: boolean;
};

export type ProductVariantDetail = {
  productVariantId: number;
  productId: number;
  variantName: string;
  sku: string | null;
  optionSignature: string;
  originalPrice: number;
  sellingPrice: number;
  active: boolean;
  inventoryQuantity: number;
  optionValues: ProductVariantOptionValue[];
  images: LegacyVariantImage[];
};

export type ProductVariantCreateRequest = {
  sku?: string;
  originalPrice: number;
  sellingPrice: number;
  inventoryQuantity?: number;
  optionValueIds?: number[];
};

export type ProductVariantUpdateRequest = {
  sku?: string;
  originalPrice: number;
  sellingPrice: number;
  optionValueIds?: number[];
};

export type GenerateVariantsRequest = {
  originalPrice: number;
  sellingPrice: number;
  inventoryQuantity?: number;
};

export type UpdateInventoryRequest = {
  quantity: number;
};

export type CreateProductVariantInput = {
  productId: number;
  payload: ProductVariantCreateRequest;
};

export type GenerateProductVariantsInput = {
  productId: number;
  payload: GenerateVariantsRequest;
};

export type UpdateProductVariantInput = {
  productId: number;
  variantId: number;
  payload: ProductVariantUpdateRequest;
};

export type DeleteProductVariantInput = {
  productId: number;
  variantId: number;
};

export type UpdateProductVariantInventoryInput = {
  productId: number;
  variantId: number;
  payload: UpdateInventoryRequest;
};

export type ToggleProductVariantStatusInput = {
  productId: number;
  variantId: number;
};

export type ProductVariantMedia = {
  id: number;
  variantId: number;
  media: ProductMedia;
  position: number;
  featured: boolean;
};

export type AssignProductVariantMediaRequest = {
  mediaIds: number[];
  featuredMediaId?: number;
};

export type AssignProductVariantMediaInput = {
  productId: number;
  variantId: number;
  payload: AssignProductVariantMediaRequest;
};

export type RemoveProductVariantMediaInput = {
  productId: number;
  variantId: number;
  mediaId: number;
};
