import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "VT Shop | Streetwear hiện đại",
  description: "VT Shop - thời trang streetwear năng động cho phong cách riêng.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-canvas antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
