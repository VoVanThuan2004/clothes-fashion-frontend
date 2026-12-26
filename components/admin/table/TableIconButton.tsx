import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type TableIconButtonProps = {
  label: string;
  title?: string;
  danger?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

export function TableIconButton({
  label,
  title,
  danger,
  disabled,
  onClick,
  children,
}: TableIconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={title ?? label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-lg text-admin-muted transition disabled:cursor-not-allowed disabled:opacity-50",
        danger
          ? "hover:bg-red-50 hover:text-admin-danger"
          : "hover:bg-admin-primary-soft hover:text-admin-main",
      )}
    >
      {children}
    </button>
  );
}
