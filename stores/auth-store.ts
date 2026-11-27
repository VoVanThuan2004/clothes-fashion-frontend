import { create } from "zustand";

export type AuthUser = {
  userId: number;
  fullName: string;
  avatar: string;
  roles: string[];
  isLoggedIn: boolean;
};

type AuthState = {
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));
