"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

type LoginModalContextValue = {
  openLogin: () => void;
};

const LoginModalContext = createContext<LoginModalContextValue | null>(null);

type LoginModalProviderProps = {
  children: ReactNode;
  onOpen: () => void;
};

export function LoginModalProvider({
  children,
  onOpen,
}: LoginModalProviderProps) {
  const openLogin = useCallback(() => onOpen(), [onOpen]);
  const value = useMemo(() => ({ openLogin }), [openLogin]);

  return (
    <LoginModalContext.Provider value={value}>
      {children}
    </LoginModalContext.Provider>
  );
}

export function useOpenLogin() {
  const context = useContext(LoginModalContext);

  if (!context) {
    throw new Error("useOpenLogin must be used within LoginModalProvider.");
  }

  return context.openLogin;
}