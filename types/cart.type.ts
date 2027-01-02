export type CartItemResponse = {
  cartItemId: number;
  productVariantId: number;
  productVariantName: string | null;
  productImage: string | null;
  productPrice: number;
  quantity: number;
};

export type CartResponse = {
  cartId: number;
  totalPrice: number;
  totalQuantity: number;
  items: CartItemResponse[];
};

export type CartRequest = {
  productVariantId: number;
  quantity: number;
};
