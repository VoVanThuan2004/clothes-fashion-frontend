export interface ProductDetailMediaResponse {
  mediaId: number;
  url: string;
  mediaType: string;
  altText: string | null;
  position: number;
  featured: boolean;
}

export interface ProductDetailOptionValueResponse {
  optionValueId: number;
  value: string;
  hexCode: string | null;
  position: number;
}

export interface ProductDetailOptionResponse {
  optionId: number;
  name: string;
  position: number;
  values: ProductDetailOptionValueResponse[];
}

export interface ProductDetailVariantOptionValueResponse {
  optionId: number;
  optionName: string;
  optionValueId: number;
  value: string;
  hexCode: string | null;
}

export interface ProductDetailVariantResponse {
  productVariantId: number;
  variantName: string;
  sku: string | null;
  originalPrice: number;
  sellingPrice: number;
  active: boolean;
  inventoryQuantity: number;
  inStock: boolean;
  optionValues: ProductDetailVariantOptionValueResponse[];
  media: ProductDetailMediaResponse[];
}

export interface ProductDetailResponse {
  productId: number;
  name: string;
  price: number;
  description: string | null;
  imagePath: string | null;
  active: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  brandName: string;
  categoryName: string;
  media: ProductDetailMediaResponse[];
  options: ProductDetailOptionResponse[];
  variants: ProductDetailVariantResponse[];
  defaultVariantId: number | null;
}
