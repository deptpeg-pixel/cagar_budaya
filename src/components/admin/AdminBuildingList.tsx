"use client";

import { Edit, Trash2 } from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { getStatusBadgeClass, padNumber } from "@/lib/utils";

interface AdminBuildingListProps {
  items: CagarBudayaItem[];
  onEdit: (item: CagarBudayaItem) => void;
  onDelete: (item: CagarBudayaItem) => void;
}

/**
 * Responsive building inventory list: card stack on mobile, data table on desktop.
 */
export default function AdminBuildingList({
  items,
  onEdit,
  onDelete,
}: AdminBuildingListProps) {
  return (
    <>
      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {items.map((b) => (
          <article
            key={b.id}
            className="rounded-xl border border-outline bg-surface p-4 shadow-lg"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 font-mono text-sm font-bold text-accent-strong">
                {padNumber(b.no)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="min-w-0 flex-1 font-semibold text-ink">
                    {b.nama}
                  </h2>
                  <span
                    className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-mono ${getStatusBadgeClass(
                      b.status
                    )}`}
                  >
                    {b.status}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {b.alamat || "Alamat belum tercatat"}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-outline pt-3">
              <div className="min-w-0">
                <dt className="text-[10px] font-mono uppercase text-ink-muted">
                  Didirikan
                </dt>
                <dd className="mt-0.5 truncate text-xs text-ink-secondary">
                  {b.didirikan || "—"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-mono uppercase text-ink-muted">
                  Koordinat
                </dt>
                <dd className="mt-0.5 truncate font-mono text-xs text-ink-secondary">
                  {b.lat !== null &&
                  b.lng !== null &&
                  Number.isFinite(b.lat) &&
                  Number.isFinite(b.lng)
                    ? `${b.lat.toFixed(3)}, ${b.lng.toFixed(3)}`
                    : "Belum disetel"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-mono uppercase text-ink-muted">
                  Media
                </dt>
                <dd className="mt-0.5 text-xs text-ink-secondary">
                  {b.fotos?.length || 0} foto/video
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex gap-2 border-t border-outline pt-3">
              <button
                type="button"
                onClick={() => onEdit(b)}
                aria-label={`Edit ${b.nama}`}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-raised text-xs font-medium text-ink-secondary hover:bg-accent hover:text-accent-contrast cursor-pointer"
              >
                <Edit className="h-4 w-4" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(b)}
                aria-label={`Hapus ${b.nama}`}
                className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-raised text-xs font-medium text-ink-secondary hover:bg-danger hover:text-ink cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </button>
            </div>
          </article>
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
                className="hover:bg-surface-raised transition-colors"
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
                <td className="py-3 px-3">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(b)}
                      className="p-1.5 rounded-lg bg-surface-raised hover:bg-accent hover:text-accent-contrast text-ink-secondary transition-colors cursor-pointer"
                      title="Edit Bangunan & Foto"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(b)}
                      className="p-1.5 rounded-lg bg-surface-raised hover:bg-danger text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                      title="Hapus Bangunan"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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

