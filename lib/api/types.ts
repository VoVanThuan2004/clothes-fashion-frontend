export type ApiResponse<T> = {
  status: "success" | "error" | "fail";
  code: number;
  message: string;
  data?: T | null;
};

// Error có kèm code từ body
export type ApiError = Error & {
  code?: number;
};

export type PageResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  numberOfElements?: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};

export type TokenResponse = {
  accessToken: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  userId: number;
  fullName: string;
  avatar: string;
  roles: string[];
};

export type UserProfileResponse = {
  userId: number;
  fullName: string;
  email: string;
  avatar: string;
  roles: string[];
};

export type Category = {
  categoryId: number;
  categoryName: string;
  parentId: number | null;
  createdAt: string;
  updatedAt: string;
};

export type CategoryNode = Category & {
  children: Category[];
};

export type CategoryRequest = {
  categoryName: string;
  parentId?: number | null;
};

export type CategoryUpdate = {
  categoryName: string;
  parentId?: number | null;
};

export type Brand = {
  brandId: number;
  brandName: string;
  createdAt: string;
  updatedAt: string;
};

export type BrandRequest = {
  brandName: string;
};

export type Product = {
  productId: number;
  name: string;
  price: number;
  description: string | null;
  imagePath: string | null;
  active: boolean;
  categoryId: number;
  brandId: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductListItem = {
  productId: number;
  name: string;
  price: number;
  description: string | null;
  imagePath: string | null;
  active: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ProductRequest = {
  name: string;
  description?: string | null;
  categoryId: number;
  brandId: number;
};

export type ProductSortBy = "name" | "price" | "createdAt";
export type SortDirection = "asc" | "desc";

export type ProductSearchParams = {
  page?: number;
  size?: number;
  keyword?: string;
  categoryIds?: number[];
  parentCategoryId?: number;
  brandIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: ProductSortBy;
  direction?: SortDirection;
  isActive?: boolean;
};

export type ProductListQuery = {
  page?: number;
  size?: number;
  keyword?: string;
  categoryIds?: number[];
  parentCategoryId?: number;
  brandIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: ProductSortBy;
  direction?: SortDirection;
};
