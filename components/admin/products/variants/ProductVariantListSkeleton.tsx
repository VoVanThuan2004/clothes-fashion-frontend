export function ProductVariantListSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-admin-border">
      <div className="hidden grid-cols-[1.3fr_1fr_1.4fr_1fr_1fr_100px_140px] gap-4 bg-admin-primary-soft/50 px-4 py-3 text-xs font-semibold text-admin-muted lg:grid">
        {Array.from({ length: 7 }, (_, index) => <span key={index} className="h-4 animate-pulse rounded bg-admin-border/70" />)}
      </div>
      <div className="divide-y divide-admin-border">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="grid gap-3 px-4 py-4 lg:grid-cols-[1.3fr_1fr_1.4fr_1fr_1fr_100px_140px] lg:items-center">
            {Array.from({ length: 7 }, (_, itemIndex) => <span key={itemIndex} className="h-4 animate-pulse rounded bg-admin-border/50" />)}
          </div>
        ))}
      </div>
    </div>
  );
}
