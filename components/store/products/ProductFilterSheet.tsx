"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

type ProductFilterSheetProps = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

export function ProductFilterSheet({
  open,
  onClose,
  children,
}: ProductFilterSheetProps) {
  useEffect(() => {
    if (!open) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Bộ lọc sản phẩm"
    >
      <button
        type="button"
        aria-label="Đóng bộ lọc"
        onClick={onClose}
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
      />

      <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col overflow-hidden rounded-t-[1.5rem] bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <h2 className="font-display text-lg font-extrabold text-ink">
            Bộ lọc
          </h2>
          <button
            type="button"
            aria-label="Đóng bộ lọc"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-primary/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}
