import axios, { AxiosHeaders, type AxiosInstance } from "axios";

import { getAccessToken } from "@/lib/auth/token-storage";

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const apiPrefix = "/api/v1";

export const publicApiClient: AxiosInstance = axios.create({
  baseURL: `${apiBaseUrl}${apiPrefix}`,
  withCredentials: true,
});

publicApiClient.interceptors.request.use((config) => {
  const accessToken = getAccessToken();

  if (accessToken) {
    const headers =
      config.headers instanceof AxiosHeaders
        ? config.headers
        : AxiosHeaders.from(
            config.headers as Parameters<typeof AxiosHeaders.from>[0],
          );

    headers.set("Authorization", `Bearer ${accessToken}`);
    config.headers = headers;
  }

  return config;
});

export default publicApiClient;
