import { Suspense } from "react";

import ProductDetailClient from "./ProductDetailClient";

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-[1280px] px-4 py-8 md:px-8">
          <div className="h-4 w-72 animate-pulse rounded bg-neutral-200" />
          <div className="mt-6 grid gap-8 md:grid-cols-[55fr_45fr] md:gap-12">
            <div className="aspect-square animate-pulse rounded-2xl bg-neutral-200" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 animate-pulse rounded bg-neutral-200" />
              <div className="h-8 w-1/3 animate-pulse rounded bg-neutral-200" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-neutral-200" />
            </div>
          </div>
        </main>
      }
    >
      <ProductDetailClient />
    </Suspense>
  );
}