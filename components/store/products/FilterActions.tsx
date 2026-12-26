"use client";

type FilterActionsProps = {
  onApply: () => void;
  onClear: () => void;
  disabled?: boolean;
};

export function FilterActions({
  onApply,
  onClear,
  disabled = false,
}: FilterActionsProps) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onApply}
        disabled={disabled}
        className="w-full rounded-control bg-primary px-4 py-3 font-display text-sm font-bold text-ink shadow-sticker transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      >
        Áp dụng
      </button>
      <button
        type="button"
        onClick={onClear}
        className="w-full rounded-control px-4 py-2 text-center text-sm font-semibold text-text-muted transition hover:text-ink"
      >
        Xóa bộ lọc
      </button>
    </div>
  );
}
