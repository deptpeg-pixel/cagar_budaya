"use client";

import {
  Archive,
  Calendar,
  Edit,
  FileText,
  Image as ImageIcon,
  MapPin,
  RotateCcw,
  X,
} from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { getStatusBadgeClass, padNumber } from "@/lib/utils";

interface AdminBuildingDetailModalProps {
  item: CagarBudayaItem;
  onClose: () => void;
  onEdit: (item: CagarBudayaItem) => void;
  onArchive: (item: CagarBudayaItem) => void;
  onRestore: (item: CagarBudayaItem) => void;
}

/**
 * Detail modal opened when tapping/clicking a building in the Admin list.
 * Houses Edit and Archive/Restore actions cleanly outside the compact list.
 */
export default function AdminBuildingDetailModal({
  item,
  onClose,
  onEdit,
  onArchive,
  onRestore,
}: AdminBuildingDetailModalProps) {
  const mainPhoto = item.fotos?.[item.mainIdx || 0] || item.fotos?.[0] || null;
  const isVideo = mainPhoto
    ? /\.(mp4|webm|mov|mkv)(\?.*)?$/i.test(mainPhoto.src)
    : false;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-xl bg-surface border border-outline rounded-2xl shadow-2xl flex flex-col max-h-[88dvh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-outline flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-accent font-bold">
                INVENTARIS #{padNumber(item.no)}
              </span>
              <span
                className={`px-2 py-0.5 rounded border text-[10px] font-mono ${getStatusBadgeClass(
                  item.status
                )}`}
              >
                {item.status}
              </span>
              {item.archived && (
                <span className="px-2 py-0.5 rounded border border-danger/40 bg-danger-surface/30 text-danger text-[10px] font-mono">
                  DIARSIPKAN
                </span>
              )}
            </div>
            <h2 className="mt-1 text-lg sm:text-xl font-serif font-bold text-ink">
              {item.nama}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="p-1.5 rounded-lg bg-surface-raised text-ink-secondary hover:text-ink transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {mainPhoto && !isVideo && (
            <div className="w-full h-44 sm:h-52 rounded-xl overflow-hidden border border-outline bg-canvas">
              <img
                src={mainPhoto.src}
                alt={item.nama}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-outline bg-surface-raised/40">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <Calendar className="w-3 h-3 text-accent" />
                <span>Didirikan</span>
              </div>
              <div className="font-semibold text-ink">
                {item.didirikan || "—"}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-outline bg-surface-raised/40">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <ImageIcon className="w-3 h-3 text-status-city" />
                <span>Media</span>
              </div>
              <div className="font-semibold text-ink">
                {item.fotos?.length || 0} foto/video
              </div>
            </div>

            <div className="p-3 rounded-xl border border-outline bg-surface-raised/40 col-span-2 sm:col-span-1">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <FileText className="w-3 h-3 text-accent" />
                <span>Surat Keputusan (SK)</span>
              </div>
              <div className="font-semibold text-ink break-words">
                {item.sk || "—"}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-outline bg-surface-raised/40 col-span-2 sm:col-span-1">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <Calendar className="w-3 h-3 text-status-provincial" />
                <span>Tanggal SK</span>
              </div>
              <div className="font-semibold text-ink">{item.tglSK || "—"}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-outline bg-surface-raised/40 space-y-1">
            <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1">
              <MapPin className="w-3 h-3 text-status-provincial" />
              <span>Lokasi &amp; Koordinat</span>
            </div>
            <p className="text-xs text-ink">
              {item.alamat || "Alamat belum tercatat lengkap"}
            </p>
            <p className="text-[11px] font-mono text-ink-secondary">
              {item.lat !== null &&
              item.lng !== null &&
              Number.isFinite(item.lat) &&
              Number.isFinite(item.lng)
                ? `${item.lat}, ${item.lng}`
                : "Koordinat belum disetel"}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-outline bg-surface-raised/40 space-y-1">
            <div className="text-[10px] font-mono text-ink-muted uppercase">
              Narasi Sejarah &amp; Arsitektur
            </div>
            <p className="text-xs text-ink-secondary leading-relaxed whitespace-pre-line">
              {item.narasi || "Narasi sejarah belum dilengkapi."}
            </p>
          </div>
        </div>

        {/* Action Footer */}
        <div className="p-4 border-t border-outline bg-surface flex items-center justify-between gap-2">
          {item.archived ? (
            <button
              type="button"
              onClick={() => onRestore(item)}
              className="flex-1 min-h-11 px-4 py-2 rounded-xl border border-status-city/40 bg-status-city/15 hover:bg-status-city/25 text-xs font-semibold text-status-city-strong flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Pulihkan ke Publik</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onArchive(item)}
              className="flex-1 min-h-11 px-4 py-2 rounded-xl border border-danger/40 bg-danger-surface/20 hover:bg-danger-surface/40 text-xs font-semibold text-danger flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Archive className="w-4 h-4" />
              <span>Arsipkan</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(item)}
            className="flex-1 min-h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-semibold hover:brightness-110 shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
          >
            <Edit className="w-4 h-4" />
            <span>Edit Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}

