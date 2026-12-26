import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import type { AdminTableAlign, AdminTableBreakpoint } from "./types";

const HIDE_BELOW: Record<AdminTableBreakpoint, string> = {
  sm: "max-sm:hidden",
  md: "max-md:hidden",
  lg: "max-lg:hidden",
  xl: "max-xl:hidden",
};

const ALIGN: Record<AdminTableAlign, string> = {
  left: "justify-start text-left",
  center: "justify-center text-center",
  right: "justify-end text-right",
};

type TableCellProps = {
  width?: number;
  align?: AdminTableAlign;
  hideBelow?: AdminTableBreakpoint;
  className?: string;
  children?: ReactNode;
};

export function TableCell({
  width,
  align = "left",
  hideBelow,
  className,
  children,
}: TableCellProps) {
  const style: CSSProperties = { flex: width ? `0 0 ${width}px` : "1 1 0%" };
  return (
    <div
      style={style}
      className={cn(
        "flex min-w-0 items-center",
        ALIGN[align],
        hideBelow && HIDE_BELOW[hideBelow],
        className,
      )}
    >
      {children}
    </div>
  );
}
