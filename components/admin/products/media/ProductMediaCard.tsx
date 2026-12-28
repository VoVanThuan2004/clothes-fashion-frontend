"use client";

import { Pencil, Star, Trash2 } from "lucide-react";
import type { ProductMedia } from "@/types/product-media.type";
import { TableIconButton } from "@/components/admin/table";
import { ProductThumbnail } from "../ProductThumbnail";

type ProductMediaCardProps = {
  media: ProductMedia;
  onEdit: (media: ProductMedia) => void;
  onDelete: (media: ProductMedia) => void;
};

export function ProductMediaCard({ media, onEdit, onDelete }: ProductMediaCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-admin-border bg-admin-card shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="relative bg-admin-primary-soft p-3">
        <ProductThumbnail
          src={media.url}
          alt={media.altText ?? "Ảnh sản phẩm"}
          className="h-56 w-full rounded-xl"
          iconClassName="h-8 w-8"
        />
        {media.featured && (
          <span className="absolute left-5 top-5 inline-flex items-center gap-1 rounded-full bg-admin-primary px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            <Star className="h-3.5 w-3.5 fill-current" />
            Ảnh đại diện
          </span>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium uppercase tracking-wide text-admin-muted">
              {media.mediaType} · Vị trí {media.position}
            </p>
            <p className="mt-1 line-clamp-2 min-h-10 text-sm text-admin-main">
              {media.altText || "Chưa có alt text"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <TableIconButton label="Chỉnh sửa media" title="Chỉnh sửa" onClick={() => onEdit(media)}>
              <Pencil className="h-4 w-4" />
            </TableIconButton>
            <TableIconButton label="Xóa media" title="Xóa" danger onClick={() => onDelete(media)}>
              <Trash2 className="h-4 w-4" />
            </TableIconButton>
          </div>
        </div>
      </div>
    </article>
  );
}
