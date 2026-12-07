"use client";

import { CheckCircle2, Clock, MinusCircle } from "lucide-react";
import { getSkStatusMeta, resolveSkStatus } from "@/lib/heritage-helpers";
import { CagarBudayaItem } from "@/lib/types";

interface SkStatusBadgeProps {
  item: Pick<CagarBudayaItem, "sk" | "skStatus" | "showSkPublic">;
  compact?: boolean;
}

/**
 * Displays either the full SK number (only when `showSkPublic` is enabled)
 * or a clean legal status indicator badge (Resmi / Dalam Proses / Belum Ada).
 */
export default function SkStatusBadge({
  item,
  compact = false,
}: SkStatusBadgeProps) {
  const status = resolveSkStatus(item);
  const meta = getSkStatusMeta(status);

  const Icon =
    status === "resmi"
      ? CheckCircle2
      : status === "proses"
      ? Clock
      : MinusCircle;

  if (item.showSkPublic && item.sk) {
    return compact ? (
      <span className="inline-flex items-center gap-1 min-w-0 truncate text-ink-secondary">
        <Icon className="w-3.5 h-3.5 text-status-city shrink-0" />
        <span className="truncate">{item.sk}</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink break-words">
        <Icon className="w-4 h-4 text-status-city shrink-0" />
        <span>{item.sk}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-mono ${
        meta.badgeClass
      } ${
        compact
          ? "px-2 py-0.5 text-[10px]"
          : "px-2.5 py-1 text-[11px]"
      }`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span className="truncate">
        {compact ? meta.shortLabel : meta.label}
      </span>
    </span>
  );
}

