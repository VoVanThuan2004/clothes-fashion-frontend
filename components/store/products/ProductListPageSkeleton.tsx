import { ProductGridSkeleton } from "./ProductGridSkeleton";

export function ProductListPageSkeleton() {
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <div className="h-3 w-32 animate-pulse rounded bg-border/60" />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="h-9 w-48 animate-pulse rounded bg-border/60" />
          <div className="mt-3 h-4 w-24 animate-pulse rounded bg-border/50" />
        </div>
        <div className="h-4 w-full max-w-xl animate-pulse rounded bg-border/50" />
      </div>

      <div className="mt-6 h-11 w-full animate-pulse rounded-control bg-border/50" />

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        <div className="hidden h-96 animate-pulse rounded-card bg-border/40 lg:block" />
        <ProductGridSkeleton />
      </div>
    </main>
  );
}
