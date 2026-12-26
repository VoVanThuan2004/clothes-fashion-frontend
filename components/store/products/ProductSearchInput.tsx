"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";

type ProductSearchInputProps = {
  keyword: string;
  onSearch: (value: string) => void;
};

export function ProductSearchInput({
  keyword,
  onSearch,
}: ProductSearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    const input = inputRef.current;

    if (!input || document.activeElement === input) return;

    if (input.value !== keyword) {
      input.value = keyword;
    }
  }, [keyword]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleChange = (value: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      onSearchRef.current(value.trim());
    }, 350);
  };

  return (
    <label className="relative block w-full sm:max-w-md">
      <span className="sr-only">Tìm kiếm theo tên sản phẩm</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      <input
        ref={inputRef}
        defaultValue={keyword}
        onChange={(event) => handleChange(event.target.value)}
        placeholder="Tìm kiếm theo tên sản phẩm..."
        maxLength={200}
        className="h-11 w-full rounded-control border border-border bg-surface pl-10 pr-4 text-sm outline-none transition placeholder:text-text-muted/70 focus:border-primary"
      />
    </label>
  );
}
