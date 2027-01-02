"use client";

import { CircleX, RotateCcw } from "lucide-react";

type CartErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function CartErrorState({ message, onRetry }: CartErrorStateProps) {
  return (
    <main className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-10">
      <section className="w-full rounded-card border border-border bg-surface px-6 py-12 text-center shadow-card sm:px-12">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
          <CircleX className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink">
          Không thể tải giỏ hàng
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-text-muted">
          {message}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-control bg-primary px-5 py-3 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5"
        >
          <RotateCcw className="h-4 w-4" />
          Thử lại
        </button>
      </section>
    </main>
  );
}