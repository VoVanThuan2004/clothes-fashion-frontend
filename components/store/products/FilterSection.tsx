"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils/cn";

type FilterSectionProps = {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
};

export function FilterSection({
  title,
  children,
  defaultOpen = true,
}: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section className="border-b border-border/60 pb-4 last:border-b-0 last:pb-0">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center justify-between gap-3 py-1 text-left font-display text-sm font-bold text-ink"
      >
        {title}
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-text-muted transition",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div id={contentId} className="mt-3">
          {children}
        </div>
      )}
    </section>
  );
}
