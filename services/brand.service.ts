import apiClient from "@/lib/api/client";
import type { ApiResponse, Brand, BrandRequest } from "@/lib/api/types";
import { unwrap } from "@/lib/api/unwrap";

export function getBrands() {
  return unwrap<Brand[]>(
    apiClient.get<ApiResponse<Brand[]>>("/brands"),
    "Không thể tải thương hiệu.",
  );
}

export function createBrand(payload: BrandRequest) {
  return unwrap<Brand>(
    apiClient.post<ApiResponse<Brand>>("/brands", payload),
    "Không thể tạo thương hiệu.",
  );
}

export function updateBrand(brandId: number, payload: BrandRequest) {
  return unwrap<Brand>(
    apiClient.put<ApiResponse<Brand>>(`/brands/${brandId}`, payload),
    "Không thể cập nhật thương hiệu.",
  );
}

export function deleteBrand(brandId: number) {
  return unwrap<null>(
    apiClient.delete<ApiResponse<null>>(`/brands/${brandId}`),
    "Không thể xóa thương hiệu.",
  );
}

export const brandService = {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
};
