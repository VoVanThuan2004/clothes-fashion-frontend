import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { AntdProvider } from "@/providers/AntdProvider";
import { NotificationHost } from "@/providers/NotificationHost";

export const metadata: Metadata = {
  title: "VT Shop | Streetwear hiện đại",
  description:
    "VT Shop - thời trang streetwear năng động cho phong cách riêng.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-canvas antialiased">
        <AntdProvider>
          <NotificationHost />
          <QueryProvider>{children}</QueryProvider>
        </AntdProvider>
      </body>
    </html>
  );
}
