"use client";

import { Archive, ChevronRight, Edit, RotateCcw } from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { getStatusBadgeClass, padNumber } from "@/lib/utils";

interface AdminBuildingListProps {
  items: CagarBudayaItem[];
  onSelect: (item: CagarBudayaItem) => void;
  onEdit: (item: CagarBudayaItem) => void;
  onArchive: (item: CagarBudayaItem) => void;
  onRestore?: (item: CagarBudayaItem) => void;
}

/**
 * Responsive building inventory list:
 * - Mobile: Compact clickable rows opening the detail modal
 * - Desktop: Full table with clickable rows and quick action buttons
 */
export default function AdminBuildingList({
  items,
  onSelect,
  onEdit,
  onArchive,
  onRestore,
}: AdminBuildingListProps) {
  return (
    <>
      {/* Mobile Compact List */}
      <div className="divide-y divide-outline overflow-hidden rounded-xl border border-outline bg-surface shadow-lg md:hidden">
        {items.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onSelect(b)}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-surface-raised active:bg-surface-raised transition-colors cursor-pointer"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 font-mono text-xs font-bold text-accent-strong">
              {padNumber(b.no)}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-ink">
                  {b.nama}
                </span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-mono ${getStatusBadgeClass(
                    b.status
                  )}`}
                >
                  {b.status}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-ink-secondary">
                {b.alamat || "Alamat belum tercatat"}
              </p>
            </div>

            <ChevronRight className="h-4 w-4 shrink-0 text-ink-muted" />
          </button>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden w-full overflow-x-auto rounded-xl border border-outline bg-surface shadow-xl md:block">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-surface text-accent-strong border-b border-outline font-mono text-[11px]">
            <tr>
              <th className="py-3 px-3 w-12 text-center">No</th>
              <th className="py-3 px-3">Nama Bangunan / Jemaat</th>
              <th className="py-3 px-3">Didirikan</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Alamat</th>
              <th className="py-3 px-3">Koordinat</th>
              <th className="py-3 px-3 text-center">Foto</th>
              <th className="py-3 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {items.map((b) => (
              <tr
                key={b.id}
                onClick={() => onSelect(b)}
                className="hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <td className="py-3 px-3 font-mono text-center text-accent font-bold">
                  {padNumber(b.no)}
                </td>
                <td className="py-3 px-3 font-medium text-ink">{b.nama}</td>
                <td className="py-3 px-3 text-ink-secondary font-mono text-[11px]">
                  {b.didirikan || "—"}
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusBadgeClass(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                </td>
                <td className="py-3 px-3 text-ink-secondary max-w-xs truncate text-[11px]">
                  {b.alamat || "—"}
                </td>
                <td className="py-3 px-3 font-mono text-[10px]">
                  {b.lat !== null &&
                  b.lng !== null &&
                  Number.isFinite(b.lat) &&
                  Number.isFinite(b.lng) ? (
                    <span className="text-status-city">
                      {b.lat.toFixed(3)}, {b.lng.toFixed(3)}
                    </span>
                  ) : (
                    <span className="text-ink-muted">Belum disetel</span>
                  )}
                </td>
                <td className="py-3 px-3 text-center font-mono text-[11px]">
                  {b.fotos && b.fotos.length > 0 ? (
                    <span className="text-accent-strong font-semibold">
                      {b.fotos.length} foto
                    </span>
                  ) : (
                    <span className="text-ink-muted">0</span>
                  )}
                </td>
                <td
                  className="py-3 px-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(b)}
                      className="p-1.5 rounded-lg bg-surface-raised hover:bg-accent hover:text-accent-contrast text-ink-secondary transition-colors cursor-pointer"
                      title="Edit Bangunan & Foto"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    {b.archived && onRestore ? (
                      <button
                        type="button"
                        onClick={() => onRestore(b)}
                        className="p-1.5 rounded-lg bg-surface-raised hover:bg-status-city text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                        title="Pulihkan dari Arsip"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onArchive(b)}
                        className="p-1.5 rounded-lg bg-surface-raised hover:bg-danger text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                        title="Arsipkan Bangunan"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
