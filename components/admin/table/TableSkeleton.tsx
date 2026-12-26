import { cn } from "@/lib/utils/cn";

type TableSkeletonProps = {
  rows?: number;
  className?: string;
};

export function TableSkeleton({ rows = 5, className }: TableSkeletonProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="h-[52px] animate-pulse rounded-xl bg-admin-primary-soft"
        />
      ))}
    </div>
  );
}
