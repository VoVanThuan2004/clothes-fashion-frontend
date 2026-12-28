export type ProductOptionValue = {
  optionValueId: number;
  value: string;
  hexCode: string | null;
  position: number;
};

export type ProductOption = {
  optionId: number;
  name: string;
  position: number;
  values: ProductOptionValue[];
};

export type ProductOptionValueRequest = {
  value: string;
  hexCode?: string | null;
  position?: number;
};

export type ProductOptionRequest = {
  name: string;
  position?: number;
  values?: ProductOptionValueRequest[];
};

export type ProductOptionUpdateRequest = {
  name?: string;
  position?: number;
};

export type CreateProductOptionInput = {
  productId: number;
  payload: ProductOptionRequest;
};

export type UpdateProductOptionInput = {
  productId: number;
  optionId: number;
  payload: ProductOptionUpdateRequest;
};

export type DeleteProductOptionInput = {
  productId: number;
  optionId: number;
};

export type CreateProductOptionValueInput = {
  productId: number;
  optionId: number;
  payload: ProductOptionValueRequest;
};

export type UpdateProductOptionValueInput = {
  productId: number;
  optionId: number;
  valueId: number;
  payload: ProductOptionValueRequest;
};

export type DeleteProductOptionValueInput = {
  productId: number;
  optionId: number;
  valueId: number;
};
