import MainLayout from "@/components/layout/MainLayout";

export default function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <MainLayout>{children}</MainLayout>;
}
