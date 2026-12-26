"use client";

import { CircleX, RotateCcw } from "lucide-react";

type WishlistErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function WishlistErrorState({
  message,
  onRetry,
}: WishlistErrorStateProps) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
        <CircleX className="h-7 w-7" />
      </div>
      <h2 className="mt-4 font-display text-xl font-extrabold text-ink">
        Không thể tải danh sách yêu thích
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-text-muted">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-control bg-primary px-5 py-2.5 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5"
      >
        <RotateCcw className="h-4 w-4" />
        Thử lại
      </button>
    </div>
  );
}
