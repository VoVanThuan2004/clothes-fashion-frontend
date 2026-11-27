import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";

import { clearAccessToken, getAccessToken, setAccessToken } from "@/lib/auth/token-storage";
import type { ApiResponse, TokenResponse } from "@/lib/api/types";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const apiPrefix = "/api/v1";
const refreshPath = "/auth/refresh-token";

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

const refreshClient = axios.create({
  baseURL: `${apiBaseUrl}${apiPrefix}`,
  withCredentials: true,
});

export const apiClient: AxiosInstance = axios.create({
  baseURL: `${apiBaseUrl}${apiPrefix}`,
  withCredentials: true,
});

let refreshPromise: Promise<string> | null = null;
let redirectingToLogin = false;

function isRefreshRequest(url?: string) {
  return url?.replace(/^https?:\/\/[^/]+/, "").endsWith(refreshPath) ?? false;
}

function isLoginRequest(url?: string) {
  return url?.replace(/^https?:\/\/[^/]+/, "").endsWith("/auth/login") ?? false;
}

function isLogoutRequest(url?: string) {
  return url?.replace(/^https?:\/\/[^/]+/, "").endsWith("/auth/logout") ?? false;
}

function getRequestHeaders(config: AxiosRequestConfig) {
  if (config.headers instanceof AxiosHeaders) {
    return config.headers;
  }

  return AxiosHeaders.from(config.headers as Parameters<typeof AxiosHeaders.from>[0]);
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<ApiResponse<TokenResponse>>(refreshPath)
      .then(({ data }) => {
        const accessToken = data.data?.accessToken;

        if (data.status !== "success" || !accessToken) {
          throw new Error(data.message || "Unable to refresh access token");
        }

        setAccessToken(accessToken);
        redirectingToLogin = false;
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

function handleAuthenticationFailure() {
  clearAccessToken();

  if (typeof window !== "undefined" && !redirectingToLogin) {
    redirectingToLogin = true;
    window.location.replace("/login");
  }
}

apiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    config.headers = getRequestHeaders(config);
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isRefreshRequest(originalRequest.url) ||
      isLoginRequest(originalRequest.url) ||
      isLogoutRequest(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const accessToken = await refreshAccessToken();
      originalRequest.headers = getRequestHeaders(originalRequest);
      originalRequest.headers.set("Authorization", `Bearer ${accessToken}`);

      return apiClient(originalRequest);
    } catch (refreshError) {
      handleAuthenticationFailure();
      return Promise.reject(refreshError);
    }
  },
);

export default apiClient;
