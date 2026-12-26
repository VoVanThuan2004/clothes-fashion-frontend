"use client";

import { ConfigProvider } from "antd";
import type { ThemeConfig } from "antd";
import viVN from "antd/locale/vi_VN";

const theme: ThemeConfig = {
  token: {
    colorPrimary: "#8499ff",
    colorSuccess: "#10b981",
    colorError: "#ef4444",
    colorWarning: "#f59e0b",
    colorInfo: "#8499ff",
    borderRadius: 12,
    fontFamily: "var(--font-inter), Arial, sans-serif",
  },
  components: {
    Notification: { width: 360 },
  },
};

export function AntdProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ConfigProvider locale={viVN} theme={theme}>
      {children}
    </ConfigProvider>
  );
}
