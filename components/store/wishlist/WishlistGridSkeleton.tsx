export function WishlistGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-card border border-border/60 bg-surface shadow-card"
        >
          <div className="aspect-[4/5] animate-pulse bg-border/40" />
          <div className="space-y-3 p-3 sm:p-4">
            <div className="h-4 w-4/5 animate-pulse rounded bg-border/50" />
            <div className="h-5 w-2/5 animate-pulse rounded bg-border/50" />
            <div className="h-3 w-3/5 animate-pulse rounded bg-border/50" />
          </div>
        </div>
      ))}
    </div>
  );
}
