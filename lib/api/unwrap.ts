import axios from "axios";
import type { ApiError, ApiResponse } from "@/lib/api/types";

export function getApiError(error: unknown, fallback: string): ApiError {
  if (axios.isAxiosError<ApiResponse<null>>(error)) {
    const body = error.response?.data;
    const err = new Error(body?.message || fallback) as ApiError;
    err.code = body?.code;   // lấy code từ body
    return err;
  }
  return error instanceof Error ? error : new Error(fallback);
}

export async function unwrap<T>(
  request: Promise<{ data: ApiResponse<T> }>,
  fallback: string,
) {
  try {
    const response = await request;

    if (response.data.status !== "success") {
      const err = new Error(response.data.message || fallback) as ApiError;
      err.code = response.data.code;   // giữ code
      throw err;
    }

    return response.data.data ?? null;
  } catch (error) {
    throw getApiError(error, fallback);
  }
}
