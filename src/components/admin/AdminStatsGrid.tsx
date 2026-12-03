"use client";

import { CagarBudayaItem } from "@/lib/types";

export type AdminQuickFilter = "all" | "nasional" | "mapped" | "photos";

interface AdminStatsGridProps {
  items: CagarBudayaItem[];
  activeFilter: AdminQuickFilter;
  onSelectFilter: (filter: AdminQuickFilter) => void;
}

/**
 * Clickable summary KPI cards shown at the top of the Admin dashboard.
 * Clicking a card filters the active inventory list below.
 */
export default function AdminStatsGrid({
  items,
  activeFilter,
  onSelectFilter,
}: AdminStatsGridProps) {
  const nationalCount = items.filter((b) => b.status === "Nasional").length;
  const mappedCount = items.filter(
    (b) =>
      b.lat !== null &&
      b.lng !== null &&
      Number.isFinite(b.lat) &&
      Number.isFinite(b.lng)
  ).length;
  const photoCount = items.filter(
    (b) => b.fotos && b.fotos.length > 0
  ).length;

  const cards: {
    id: AdminQuickFilter;
    label: string;
    value: number;
    unit: string;
    valueClass: string;
  }[] = [
    {
      id: "all",
      label: "Total Terdata",
      value: items.length,
      unit: "Bangunan",
      valueClass: "text-accent-strong",
    },
    {
      id: "nasional",
      label: "Status Nasional",
      value: nationalCount,
      unit: "Bangunan",
      valueClass: "text-accent",
    },
    {
      id: "mapped",
      label: "Titik Peta Terdaftar",
      value: mappedCount,
      unit: "Titik",
      valueClass: "text-status-provincial",
    },
    {
      id: "photos",
      label: "Bangunan Berfoto",
      value: photoCount,
      unit: "Bangunan",
      valueClass: "text-status-city",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => {
        const isActive = activeFilter === card.id;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() =>
              onSelectFilter(isActive && card.id !== "all" ? "all" : card.id)
            }
            aria-pressed={isActive}
            className={`text-left p-3 sm:p-4 rounded-xl border transition-all cursor-pointer ${
              isActive
                ? "border-accent bg-accent/10 shadow-md"
                : "border-outline bg-surface hover:border-accent/50"
            }`}
          >
            <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center justify-between gap-1">
              <span className="truncate">{card.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
              )}
            </div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className={`text-xl sm:text-2xl font-bold ${card.valueClass}`}>
                {card.value}
              </span>
              <span className="text-[11px] sm:text-xs text-ink-secondary">
                {card.unit}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
