export function ProductMediaGridSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card">
          <div className="h-56 animate-pulse bg-admin-primary-soft" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-28 animate-pulse rounded bg-admin-border" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-admin-border" />
            <div className="h-8 w-24 animate-pulse rounded bg-admin-border" />
          </div>
        </div>
      ))}
    </div>
  );
}
