"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";

import { useWishlistList } from "@/hooks/useWishlistList";
import { useAuthStore } from "@/stores/auth-store";
import { WishlistCard } from "./WishlistCard";
import { WishlistEmptyState } from "./WishlistEmptyState";
import { WishlistErrorState } from "./WishlistErrorState";
import { WishlistGridSkeleton } from "./WishlistGridSkeleton";

const PAGE_SIZE = 10;

export function WishlistPage() {
  const isLoggedIn = useAuthStore(
    (state) => state.user?.isLoggedIn === true,
  );
  const wishlistQuery = useWishlistList(PAGE_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = wishlistQuery;

  const items = useMemo(
    () => wishlistQuery.data?.pages.flatMap((page) => page?.content ?? []) ?? [],
    [wishlistQuery.data?.pages],
  );

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          void fetchNextPage();
        }
      },
      { rootMargin: "0px 0px 360px 0px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  ]);

  if (!isLoggedIn) {
    return (
      <main className="mx-auto flex min-h-[520px] max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-10">
        <section className="w-full max-w-xl rounded-card border border-border bg-surface px-6 py-12 text-center shadow-card sm:px-12">
          <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-ink">
            Đăng nhập để xem danh sách yêu thích
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">
            Hãy đăng nhập để lưu và xem lại những sản phẩm bạn yêu thích.
          </p>
        </section>
      </main>
    );
  }

  const isInitialLoading = wishlistQuery.isPending;
  const hasInitialError = wishlistQuery.isError && items.length === 0;
  const errorMessage =
    wishlistQuery.error instanceof Error
      ? wishlistQuery.error.message
      : "Vui lòng thử lại sau.";

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-10">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 text-xs font-semibold text-text-muted">
          <li>
            <Link href="/" className="transition hover:text-ink">
              Trang chủ
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            Danh sách yêu thích
          </li>
        </ol>
      </nav>

      <header className="mt-4">
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-ink sm:text-4xl">
          DANH SÁCH YÊU THÍCH
        </h1>
        <p className="mt-2 text-sm font-semibold text-text-muted">
          {isInitialLoading
            ? "Đang tải danh sách..."
            : `${wishlistQuery.data?.pages[0]?.totalElements ?? 0} sản phẩm`}
        </p>
      </header>

      <section className="mt-6 min-w-0">
        {isInitialLoading ? (
          <WishlistGridSkeleton />
        ) : hasInitialError ? (
          <WishlistErrorState
            message={errorMessage}
            onRetry={() => void wishlistQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <WishlistEmptyState />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {items.map((item) => (
                <WishlistCard key={item.wishListId} item={item} />
              ))}
            </div>

            <div ref={loadMoreRef} className="flex min-h-16 items-center justify-center">
              {isFetchingNextPage ? (
                <p className="text-sm font-semibold text-text-muted">
                  Đang tải thêm sản phẩm...
                </p>
              ) : wishlistQuery.isFetchNextPageError ? (
                <button
                  type="button"
                  onClick={() => void fetchNextPage()}
                  className="rounded-control bg-primary px-4 py-2 font-display text-sm font-bold text-ink"
                >
                  Thử tải lại
                </button>
              ) : !wishlistQuery.hasNextPage ? (
                <p className="text-xs font-semibold text-text-muted">
                  Đã hiển thị tất cả sản phẩm yêu thích
                </p>
              ) : null}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
