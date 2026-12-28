export function ProductOptionListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="rounded-xl border border-admin-border p-4">
          <div className="h-5 w-1/3 animate-pulse rounded bg-admin-border" />
          <div className="mt-3 h-3 w-1/4 animate-pulse rounded bg-admin-border" />
        </div>
      ))}
    </div>
  );
}
