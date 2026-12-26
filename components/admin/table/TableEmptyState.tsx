import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

type TableEmptyStateProps = {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
};

export function TableEmptyState({
  icon,
  title,
  description,
  action,
}: TableEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon ?? <Inbox className="h-10 w-10 text-admin-primary" />}
      <h3 className="mt-3 font-display font-semibold text-admin-main">{title}</h3>
      {description && <p className="mt-1 text-sm text-admin-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
