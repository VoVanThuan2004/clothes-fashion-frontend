export function CartSkeleton() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <div className="h-4 w-32 animate-pulse rounded bg-neutral-200" />
      <div className="mt-4 h-9 w-64 max-w-full animate-pulse rounded bg-neutral-200" />
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-4 rounded-card border border-border bg-surface p-4 shadow-card">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex animate-pulse gap-4 border-b border-black/5 pb-4 last:border-b-0 last:pb-0"
            >
              <div className="h-24 w-20 shrink-0 rounded-xl bg-border/50 sm:h-28 sm:w-24" />
              <div className="flex-1 space-y-3">
                <div className="h-4 w-2/3 rounded bg-border/50" />
                <div className="h-3 w-1/3 rounded bg-border/50" />
                <div className="h-9 w-32 rounded-xl bg-border/50" />
              </div>
              <div className="h-6 w-20 rounded bg-border/50" />
            </div>
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-card border border-border bg-surface-muted/40 lg:sticky lg:top-24" />
      </div>
    </main>
  );
}