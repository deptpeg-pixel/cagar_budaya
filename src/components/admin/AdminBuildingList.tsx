"use client";

import { useMemo, useState } from "react";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  Edit,
  RotateCcw,
} from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { extractFoundedYear } from "@/lib/heritage-helpers";
import { getStatusBadgeClass, padNumber } from "@/lib/utils";

type SortKey =
  | "no"
  | "nama"
  | "didirikan"
  | "status"
  | "alamat"
  | "koordinat"
  | "foto";
type SortDir = "asc" | "desc";

const STATUS_RANK: Record<string, number> = {
  Nasional: 1,
  Provinsi: 2,
  Kota: 3,
  Kabupaten: 4,
};

interface AdminBuildingListProps {
  items: CagarBudayaItem[];
  onSelect: (item: CagarBudayaItem) => void;
  onEdit: (item: CagarBudayaItem) => void;
  onArchive: (item: CagarBudayaItem) => void;
  onRestore?: (item: CagarBudayaItem) => void;
}

/**
 * Responsive building inventory list with sortable desktop column headers:
 * - Mobile: Compact clickable rows opening the detail modal
 * - Desktop: Full sortable table with clickable rows and quick action buttons
 */
export default function AdminBuildingList({
  items,
  onSelect,
  onEdit,
  onArchive,
  onRestore,
}: AdminBuildingListProps) {
  const [sortKey, setSortKey] = useState<SortKey>("no");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortedItems = useMemo(() => {
    const dir = sortDir === "asc" ? 1 : -1;
    return [...items].sort((a, b) => {
      switch (sortKey) {
        case "no":
          return (a.no - b.no) * dir;
        case "nama":
          return a.nama.localeCompare(b.nama, "id") * dir;
        case "didirikan": {
          const ya = a.tahunDidirikan ?? extractFoundedYear(a.didirikan) ?? 9999;
          const yb = b.tahunDidirikan ?? extractFoundedYear(b.didirikan) ?? 9999;
          return (ya - yb) * dir;
        }
        case "status": {
          const ra = STATUS_RANK[a.status] ?? 99;
          const rb = STATUS_RANK[b.status] ?? 99;
          return (ra - rb) * dir;
        }
        case "alamat":
          return (a.alamat || "").localeCompare(b.alamat || "", "id") * dir;
        case "koordinat": {
          const hasA = a.lat !== null && a.lng !== null ? 1 : 0;
          const hasB = b.lat !== null && b.lng !== null ? 1 : 0;
          if (hasA !== hasB) return (hasB - hasA) * dir;
          return ((a.lat ?? 0) - (b.lat ?? 0)) * dir;
        }
        case "foto":
          return ((a.fotos?.length || 0) - (b.fotos?.length || 0)) * dir;
        default:
          return 0;
      }
    });
  }, [items, sortKey, sortDir]);

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) {
      return <ArrowUpDown className="w-3 h-3 opacity-45 shrink-0" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="w-3 h-3 text-accent shrink-0" />
    ) : (
      <ArrowDown className="w-3 h-3 text-accent shrink-0" />
    );
  };

  const columns: {
    key: SortKey;
    label: string;
    align?: "center" | "left";
    widthClass?: string;
  }[] = [
    { key: "no", label: "No", align: "center", widthClass: "w-14" },
    { key: "nama", label: "Nama Bangunan / Jemaat" },
    { key: "didirikan", label: "Didirikan" },
    { key: "status", label: "Status" },
    { key: "alamat", label: "Alamat" },
    { key: "koordinat", label: "Koordinat" },
    { key: "foto", label: "Foto", align: "center" },
  ];

  return (
    <>
      {/* Mobile Compact List */}
      <div className="divide-y divide-outline overflow-hidden rounded-xl border border-outline bg-surface shadow-lg md:hidden">
        {sortedItems.map((b) => (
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
              {columns.map((col) => (
                <th
                  key={col.key}
                  aria-sort={
                    sortKey === col.key
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className={`py-2.5 px-3 ${col.widthClass || ""} ${
                    col.align === "center" ? "text-center" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className={`inline-flex items-center gap-1.5 hover:text-accent transition-colors cursor-pointer ${
                      col.align === "center" ? "justify-center w-full" : ""
                    } ${sortKey === col.key ? "text-accent font-bold" : ""}`}
                  >
                    <span>{col.label}</span>
                    {renderSortIcon(col.key)}
                  </button>
                </th>
              ))}
              <th className="py-2.5 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {sortedItems.map((b) => (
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
