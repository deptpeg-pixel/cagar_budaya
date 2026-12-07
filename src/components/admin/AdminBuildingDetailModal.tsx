"use client";

import { useEffect, useState } from "react";
import {
  Archive,
  Calendar,
  ChevronLeft,
  ChevronRight,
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

const isVideoUrl = (src: string) => /\.(mp4|webm|mov|mkv)(\?.*)?$/i.test(src);

/**
 * Detail modal opened when tapping/clicking a building in the Admin list.
 * Includes an interactive multi-media preview + thumbnail filmstrip and
 * Edit / Archive / Restore actions.
 */
export default function AdminBuildingDetailModal({
  item,
  onClose,
  onEdit,
  onArchive,
  onRestore,
}: AdminBuildingDetailModalProps) {
  const mediaList = item.fotos || [];
  const [mediaIndex, setMediaIndex] = useState(() =>
    Math.min(item.mainIdx || 0, Math.max(mediaList.length - 1, 0))
  );

  const activeMedia = mediaList[mediaIndex] || mediaList[0] || null;
  const activeIsVideo = activeMedia ? isVideoUrl(activeMedia.src) : false;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handlePrevMedia = () => {
    setMediaIndex((prev) => (prev > 0 ? prev - 1 : mediaList.length - 1));
  };

  const handleNextMedia = () => {
    setMediaIndex((prev) => (prev < mediaList.length - 1 ? prev + 1 : 0));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail ${item.nama}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-3 sm:p-4"
    >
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
          {activeMedia && (
            <div className="space-y-2">
              {/* Main Preview */}
              <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden border border-outline bg-canvas">
                {activeIsVideo ? (
                  <video
                    key={activeMedia.src}
                    src={activeMedia.src}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-overlay"
                  />
                ) : (
                  <img
                    src={activeMedia.src}
                    alt={activeMedia.cap || item.nama}
                    className="w-full h-full object-cover"
                  />
                )}

                {mediaList.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevMedia}
                      aria-label="Media sebelumnya"
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-overlay/75 text-ink hover:bg-overlay border border-outline/60 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMedia}
                      aria-label="Media berikutnya"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-overlay/75 text-ink hover:bg-overlay border border-outline/60 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-overlay/80 border border-outline/60 text-[10px] font-mono text-ink">
                      {mediaIndex + 1} / {mediaList.length}
                    </span>
                  </>
                )}
              </div>

              {activeMedia.cap && (
                <p className="text-[11px] font-serif italic text-ink-secondary text-center px-2">
                  “{activeMedia.cap}”
                </p>
              )}

              {/* Thumbnail Filmstrip */}
              {mediaList.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {mediaList.map((media, idx) => {
                    const isSelected = idx === mediaIndex;
                    const thumbIsVideo = isVideoUrl(media.src);
                    return (
                      <button
                        key={media.id || idx}
                        type="button"
                        onClick={() => setMediaIndex(idx)}
                        aria-label={`Pilih media ${idx + 1}`}
                        className={`w-14 h-14 rounded-lg border overflow-hidden shrink-0 cursor-pointer transition-all bg-surface-raised ${
                          isSelected
                            ? "border-accent ring-2 ring-accent/40"
                            : "border-outline opacity-70 hover:opacity-100 hover:border-accent/60"
                        }`}
                      >
                        {thumbIsVideo ? (
                          <div className="w-full h-full flex items-center justify-center text-[9px] font-mono text-accent bg-surface-raised">
                            ▶ VIDEO
                          </div>
                        ) : (
                          <img
                            src={media.src}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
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
                {mediaList.length} foto/video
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
              <div className="mt-1 text-[10px] font-mono text-ink-muted">
                Publik:{" "}
                {item.showSkPublic
                  ? "Nomor SK ditampilkan"
                  : "Hanya indikator status"}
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
