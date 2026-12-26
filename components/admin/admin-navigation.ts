import {
  Award,
  FolderTree,
  LayoutDashboard,
  Package,
  type LucideIcon,
} from "lucide-react";

export type AdminNavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export const adminNavigation: AdminNavigationItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Danh mục", href: "/admin/categories", icon: FolderTree },
  { label: "Thương hiệu", href: "/admin/brands", icon: Award },
  { label: "Sản phẩm", href: "/admin/products", icon: Package },
];
