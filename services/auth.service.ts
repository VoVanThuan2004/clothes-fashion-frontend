import axios from "axios";
import apiClient from "@/lib/api/client";
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  UserProfileResponse,
} from "@/lib/api/types";

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  try {
    const response = await apiClient.post<ApiResponse<LoginResponse>>(
      "/auth/login",
      payload,
    );

    if (response.data.status !== "success" || !response.data.data) {
      throw new Error(response.data.message || "Đăng nhập thất bại.");
    }

    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError<ApiResponse<null>>(error)) {
      throw new Error(error.response?.data?.message || "Đăng nhập thất bại.");
    }

    throw error;
  }
}

export async function fetchUserProfile(): Promise<UserProfileResponse> {
  const response = await apiClient.get<ApiResponse<UserProfileResponse>>(
    "/users",
  );

  if (response.data.status !== "success" || !response.data.data) {
    throw new Error(response.data.message || "Không thể tải thông tin tài khoản.");
  }

  return response.data.data;
}

export async function logout(): Promise<void> {
  const response = await apiClient.post<ApiResponse<null>>("/auth/logout");

  if (response.data.status !== "success") {
    throw new Error(response.data.message || "Đăng xuất thất bại.");
  }
}

export const authService = { login, fetchUserProfile, logout };
