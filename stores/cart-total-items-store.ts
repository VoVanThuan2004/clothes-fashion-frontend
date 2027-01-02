import { create } from "zustand";

type CartTotalItemsState = {
  userId: number | null;
  totalItems: number;
  setCartTotalItems: (userId: number, totalItems: number) => void;
  resetCartTotalItems: () => void;
};

export const useCartTotalItemsStore = create<CartTotalItemsState>((set) => ({
  userId: null,
  totalItems: 0,
  setCartTotalItems: (userId, totalItems) => set({ userId, totalItems }),
  resetCartTotalItems: () => set({ userId: null, totalItems: 0 }),
}));