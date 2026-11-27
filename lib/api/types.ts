export type ApiResponse<T> = {
  status: "success" | "error";
  code: number;
  message: string;
  data?: T | null;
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
