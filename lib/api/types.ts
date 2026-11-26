export type ApiResponse<T> = {
  status: "success" | "error";
  code: number;
  message: string;
  data: T | null;
};

export type TokenResponse = {
  accessToken: string;
};
