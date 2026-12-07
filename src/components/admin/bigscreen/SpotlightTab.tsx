"use client";

import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  Sparkles,
} from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { getStatusBadgeClass, padNumber } from "@/lib/utils";
import ArchImage from "@/components/ArchImage";

interface SpotlightTabProps {
  items: CagarBudayaItem[];
  currentBuilding: CagarBudayaItem;
  currentIndex: number;
  photoIndex: number;
  onSelectBuilding: (index: number) => void;
  onSelectPhoto: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onEditItem: (item: CagarBudayaItem) => void;
}

/**
 * Spotlight presentation tab showcasing a single heritage building with
 * architectural arch photo frame, historical narrative, and bottom filmstrip ticker.
 */
export default function SpotlightTab({
  items,
  currentBuilding,
  currentIndex,
  photoIndex,
  onSelectBuilding,
  onSelectPhoto,
  onPrev,
  onNext,
  onEditItem,
}: SpotlightTabProps) {
  const hasPhotos = Boolean(
    currentBuilding.fotos && currentBuilding.fotos.length > 0
  );
  const currentPhoto = hasPhotos
    ? currentBuilding.fotos[photoIndex] || currentBuilding.fotos[0]
    : null;

  return (
    <div className="lg:h-full flex flex-col justify-between max-w-7xl mx-auto w-full gap-5 lg:gap-6 animate-fade-in">
      {/* Top Spotlight Theater Body */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-h-0">
        {/* Left Column: Monumental Arch Visual */}
        <div className="lg:col-span-5 lg:h-full flex flex-col items-center justify-center relative space-y-3">
          <div className="relative w-full max-w-sm sm:max-w-md h-[280px] sm:h-[360px] lg:h-[400px] arch-frame gold-glow-animated group transition-all duration-700">
            <div className="absolute inset-0 z-0">
              <ArchImage
                src={currentPhoto?.src}
                title={currentBuilding.nama}
                no={currentBuilding.no}
                status={currentBuilding.status}
                didirikan={currentBuilding.didirikan}
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-overlay/80 to-transparent pointer-events-none" />
            </div>

            <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-1 rounded-full bg-accent text-accent-contrast text-xs font-mono tracking-widest font-bold uppercase shadow-lg">
              NO. {padNumber(currentBuilding.no)} · {currentBuilding.status}
            </div>
          </div>

          {/* Caption & Media Dots */}
          <div className="w-full max-w-md bg-surface border border-outline rounded-xl p-3 text-center space-y-1.5 shadow-lg">
            <p className="text-xs font-serif italic text-accent-strong line-clamp-2">
              “{currentPhoto?.cap || currentBuilding.nama}”
            </p>
            {hasPhotos && currentBuilding.fotos.length > 1 && (
              <div className="flex justify-center gap-1.5 pt-1">
                {currentBuilding.fotos.map((_, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    aria-label={`Lihat media ${pIdx + 1}`}
                    onClick={() => onSelectPhoto(pIdx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      pIdx === photoIndex
                        ? "w-5 bg-accent"
                        : "w-2 bg-surface-hover"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Typography & Narrative */}
        <div className="lg:col-span-7 space-y-5 h-full flex flex-col justify-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="text-xs font-mono uppercase tracking-widest text-accent font-bold">
                INVENTARIS RESMI #{padNumber(currentBuilding.no)}
              </span>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-mono border font-semibold ${getStatusBadgeClass(
                  currentBuilding.status
                )}`}
              >
                {currentBuilding.status}
              </span>
              {currentBuilding.tahunDidirikan && (
                <span className="text-xs font-mono text-ink-secondary bg-surface px-2.5 py-0.5 rounded-md border border-outline">
                  ✦ {currentBuilding.didirikan}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-ink tracking-tight leading-tight">
              {currentBuilding.nama}
            </h1>
          </div>

          {/* Key Attributes Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl border border-outline bg-surface/80 backdrop-blur-sm">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <Calendar className="w-3 h-3 text-accent" />
                <span>Didirikan</span>
              </div>
              <div className="font-semibold text-ink text-sm">
                {currentBuilding.didirikan || "—"}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-outline bg-surface/80 backdrop-blur-sm">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <FileText className="w-3 h-3 text-status-city" />
                <span>Surat Keputusan (SK)</span>
              </div>
              <div className="font-semibold text-ink truncate text-xs">
                {currentBuilding.sk || "—"}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 rounded-xl border border-outline bg-surface/80 backdrop-blur-sm">
              <div className="text-[10px] font-mono text-ink-muted uppercase flex items-center gap-1 mb-1">
                <Calendar className="w-3 h-3 text-status-provincial" />
                <span>Tanggal SK</span>
              </div>
              <div className="font-semibold text-ink text-xs">
                {currentBuilding.tglSK || "—"}
              </div>
            </div>
          </div>

          {/* Historical Narrative Box */}
          <div className="p-5 rounded-2xl border border-outline bg-surface/90 backdrop-blur-md space-y-2 relative shadow-xl">
            <div className="text-[11px] font-mono uppercase tracking-widest text-accent flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Narasi Sejarah & Arsitektur</span>
              </span>
              <button
                type="button"
                onClick={() => onEditItem(currentBuilding)}
                className="px-2.5 py-1 rounded bg-accent/20 hover:bg-accent text-accent-strong hover:text-accent-contrast border border-accent/50 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Edit3 className="w-3 h-3 shrink-0" />
                <span className="sm:hidden">Edit Live</span>
                <span className="hidden sm:inline">Edit Langsung (Live)</span>
              </button>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed font-light max-h-36 overflow-y-auto whitespace-pre-line">
              {currentBuilding.narasi ||
                "Narasi sejarah gedung belum dilengkapi. Klik tombol 'Edit Langsung' untuk menambahkan keterangan arsitektur dan sejarah berdirinya."}
            </p>
          </div>

          {/* Address & GPS Pulse Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-outline bg-surface">
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-status-city" />
                <span className="absolute w-3 h-3 rounded-full bg-status-city radar-ping" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-ink">
                  {currentBuilding.alamat || "Alamat belum tercatat lengkap"}
                </div>
                <div className="text-[10px] font-mono text-ink-muted">
                  KOORDINAT:{" "}
                  {currentBuilding.lat && currentBuilding.lng
                    ? `${currentBuilding.lat}, ${currentBuilding.lng}`
                    : "BELUM DISET"}
                </div>
              </div>
            </div>

            <div className="text-right text-xs font-mono text-accent">
              GEDUNG {currentIndex + 1} / {items.length}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Rolling Ticker Carousel */}
      <div className="border-t border-outline pt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Bangunan Sebelumnya"
          className="p-3 rounded-xl border border-outline bg-surface hover:bg-accent hover:text-accent-contrast text-ink transition-all cursor-pointer flex-shrink-0"
          title="Bangunan Sebelumnya (←)"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 overflow-x-auto flex items-center gap-2.5 py-1 scrollbar-none">
          {items.map((b, idx) => {
            const isCur = idx === currentIndex;
            const thumb = b.fotos && b.fotos.length > 0 ? b.fotos[0].src : null;

            return (
              <div
                key={b.id}
                onClick={() => onSelectBuilding(idx)}
                className={`flex-shrink-0 w-36 p-2 rounded-xl border cursor-pointer transition-all duration-300 ${
                  isCur
                    ? "bg-surface-raised border-accent shadow-lg shadow-accent/20 scale-105"
                    : "bg-surface border-outline hover:border-outline-strong opacity-60 hover:opacity-100"
                }`}
              >
                <div className="w-full h-12 rounded-lg bg-canvas overflow-hidden mb-1 relative">
                  {thumb ? (
                    /\.(mp4|webm|mov|mkv)(\?.*)?$/i.test(thumb) ? (
                      <div className="w-full h-full flex items-center justify-center text-[9px] font-mono text-accent bg-surface-raised">
                        ▶ VIDEO
                      </div>
                    ) : (
                      <img
                        src={thumb}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] font-mono text-ink-muted">
                      NO FOTO
                    </div>
                  )}
                  <span className="absolute top-1 left-1 px-1 rounded bg-overlay/70 text-[8px] font-mono text-accent font-bold">
                    #{padNumber(b.no)}
                  </span>
                </div>
                <div className="text-[10px] font-medium text-ink truncate">
                  {b.nama}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNext}
          aria-label="Bangunan Berikutnya"
          className="p-3 rounded-xl border border-outline bg-surface hover:bg-accent hover:text-accent-contrast text-ink transition-all cursor-pointer flex-shrink-0"
          title="Bangunan Berikutnya (→)"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

