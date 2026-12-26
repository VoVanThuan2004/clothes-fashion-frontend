import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type TableRowProps = {
  className?: string;
  children: ReactNode;
};

export function TableRow({ className, children }: TableRowProps) {
  return (
    <div
      className={cn(
        "flex min-h-[52px] items-center gap-2 rounded-xl px-3 text-sm text-admin-main transition hover:bg-admin-row-hover sm:gap-3",
        className,
      )}
    >
      {children}
    </div>
  );
}
