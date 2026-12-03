"use client";

import { CagarBudayaItem } from "@/lib/types";

interface AdminStatsGridProps {
  items: CagarBudayaItem[];
}

/**
 * Summary KPI cards shown at the top of the Admin dashboard.
 */
export default function AdminStatsGrid({ items }: AdminStatsGridProps) {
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

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
        <div className="text-[10px] font-mono text-ink-muted uppercase">
          Total Terdata
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold text-accent-strong">
            {items.length}
          </span>
          <span className="text-[11px] sm:text-xs text-ink-secondary">
            Bangunan
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
        <div className="text-[10px] font-mono text-ink-muted uppercase">
          Status Nasional
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold text-accent">
            {nationalCount}
          </span>
          <span className="text-[11px] sm:text-xs text-ink-secondary">
            Bangunan
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
        <div className="text-[10px] font-mono text-ink-muted uppercase">
          Titik Peta Terdaftar
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold text-status-provincial">
            {mappedCount}
          </span>
          <span className="text-[11px] sm:text-xs text-ink-secondary">
            Titik
          </span>
        </div>
      </div>

      <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
        <div className="text-[10px] font-mono text-ink-muted uppercase">
          Bangunan Berfoto
        </div>
        <div className="mt-1 flex items-baseline gap-1">
          <span className="text-xl sm:text-2xl font-bold text-status-city">
            {photoCount}
          </span>
          <span className="text-[11px] sm:text-xs text-ink-secondary">
            Bangunan
          </span>
        </div>
      </div>
    </div>
  );
}

