export type WishListItem = {
  wishListId: number;
  productId: number;
  productName: string;
  productPrice: number;
  productImage: string | null;
  addedAt: string | null;
};

export type WishListPage = {
  content: WishListItem[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};

export type WishListQuery = {
  page?: number;
  size?: number;
};
