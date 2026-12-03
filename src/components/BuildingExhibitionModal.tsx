"use client";

import { useEffect, useRef, useState } from "react";
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Calendar, 
  FileText, 
  ExternalLink, 
  Sparkles, 
  BookOpen,
  Compass,
  Award,
  Share2,
  Check
} from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { getStatusBadgeClass, getStatusColor, padNumber } from "@/lib/utils";
import { getEraInfo } from "@/lib/heritage-helpers";
import ArchImage from "./ArchImage";

interface BuildingExhibitionModalProps {
  building: CagarBudayaItem | null;
  allBuildings: CagarBudayaItem[];
  onClose: () => void;
  onSelectBuilding: (building: CagarBudayaItem) => void;
  onFocusOnMap?: (buildingId: string) => void;
}

export default function BuildingExhibitionModal({
  building,
  allBuildings,
  onClose,
  onSelectBuilding,
  onFocusOnMap,
}: BuildingExhibitionModalProps) {
  const [photoSelection, setPhotoSelection] = useState<{
    buildingId: string;
    index: number;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activePhotoIdx =
    photoSelection && building && photoSelection.buildingId === building.id
      ? photoSelection.index
      : 0;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const onSelectBuildingRef = useRef(onSelectBuilding);

  useEffect(() => {
    onCloseRef.current = onClose;
    onSelectBuildingRef.current = onSelectBuilding;
  }, [onClose, onSelectBuilding]);

  const currentIdx = building
    ? allBuildings.findIndex((b) => b.id === building.id)
    : -1;
  const prevBuilding =
    currentIdx > 0 ? allBuildings[currentIdx - 1] : allBuildings[allBuildings.length - 1];
  const nextBuilding =
    currentIdx >= 0 && currentIdx < allBuildings.length - 1
      ? allBuildings[currentIdx + 1]
      : allBuildings[0];

  const handlePrevBuilding = () => {
    if (prevBuilding) {
      setPhotoSelection(null);
      onSelectBuilding(prevBuilding);
    }
  };

  const handleNextBuilding = () => {
    if (nextBuilding) {
      setPhotoSelection(null);
      onSelectBuilding(nextBuilding);
    }
  };

  const handleClose = () => {
    setPhotoSelection(null);
    onClose();
  };

  useEffect(() => {
    if (!building) return;
    const buildingIndex = allBuildings.findIndex((item) => item.id === building.id);
    const keyboardPrevBuilding =
      buildingIndex > 0
        ? allBuildings[buildingIndex - 1]
        : allBuildings[allBuildings.length - 1];
    const keyboardNextBuilding =
      buildingIndex >= 0 && buildingIndex < allBuildings.length - 1
        ? allBuildings[buildingIndex + 1]
        : allBuildings[0];
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setPhotoSelection(null);
        onCloseRef.current();
        return;
      }
      if (e.key === "ArrowRight" && keyboardNextBuilding) {
        setPhotoSelection(null);
        onSelectBuildingRef.current(keyboardNextBuilding);
      }
      if (e.key === "ArrowLeft" && keyboardPrevBuilding) {
        setPhotoSelection(null);
        onSelectBuildingRef.current(keyboardPrevBuilding);
      }
      if (e.key === "Tab") {
        const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableElements?.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [building, allBuildings]);

  if (!building) return null;

  const fotos = building.fotos || [];
  const currentPhoto = fotos[activePhotoIdx] || fotos[0];
  const statusColor = getStatusColor(building.status);
  const eraInfo = getEraInfo(
    building.tahunDidirikan,
    building.didirikan,
    building.eraArsitektur
  );
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/?monumen=${encodeURIComponent(building.id)}`
      : `/?monumen=${encodeURIComponent(building.id)}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(building.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === building.id ? null : prev));
      }, 2200);
    } catch {
      // Fallback ignored if clipboard is restricted
    }
  };

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `${building.nama} (${building.didirikan || "Cagar Budaya GPIB"}) — ${
      building.alamat
    }\nJelajahi sejarah & arsitekturnya: ${shareUrl}`
  )}`;

  return (
    <div className="fixed inset-0 z-[60] flex items-stretch sm:items-center justify-center bg-overlay/90 backdrop-blur-xl p-0 sm:p-6 overflow-hidden animate-fade-in">
      {/* Ambient Background Glow */}
      <div
        className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full blur-[160px] opacity-20"
        style={{ backgroundColor: statusColor }}
      />

      {/* Modal Container */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="building-exhibition-title"
        tabIndex={-1}
        className="relative w-full max-w-5xl h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[92vh] bg-surface border-0 sm:border border-outline rounded-none sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Top Bar */}
        <div className="shrink-0 px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:py-4 border-b border-outline bg-surface/95 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 flex items-center gap-1.5 sm:gap-3">
            <span className="px-2.5 sm:px-3 py-1 rounded-full bg-accent/15 border border-accent/40 text-[10px] sm:text-xs font-mono font-bold text-accent-strong whitespace-nowrap">
              <span className="sm:hidden">#{padNumber(building.no)}</span>
              <span className="hidden sm:inline">MONUMEN #{padNumber(building.no)}</span>
            </span>
            <span
              className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-mono border font-semibold whitespace-nowrap ${getStatusBadgeClass(
                building.status
              )}`}
            >
              ✦ {building.status}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Tutup detail bangunan"
            title="Tutup detail (Esc)"
            className="shrink-0 w-11 h-11 flex items-center justify-center rounded-full bg-surface hover:bg-accent text-ink-secondary hover:text-accent-contrast border border-outline transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Exhibition Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
          {/* Left Column: Monumental Arch Frame */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative w-full aspect-[16/10] sm:aspect-[4/4.6] arch-frame gold-glow-animated overflow-hidden group">
              <ArchImage
                src={currentPhoto?.src}
                title={building.nama}
                no={building.no}
                status={building.status}
                didirikan={building.didirikan}
                priority
              />

              {/* Subtle bottom gradient for plaque */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-overlay/80 to-transparent pointer-events-none" />

              {/* Classic Bottom-Centered Plaque */}
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-1 rounded-full bg-accent text-accent-contrast text-[10px] font-mono font-bold tracking-widest uppercase shadow-lg">
                NO. {padNumber(building.no)} · {building.status}
              </div>
            </div>

            {/* Caption Outside Arch Frame (Never covers photo or gets clipped!) */}
            <div className="p-3 rounded-xl bg-surface border border-outline text-center">
              <p className="text-xs font-serif italic text-accent-strong">
                “{currentPhoto?.cap || `Arsitektur bersejarah ${building.nama}`}”
              </p>
            </div>

            {/* Thumbnail Selector if Multiple Photos */}
            {fotos.length > 1 && (
            <div className="flex items-center justify-start sm:justify-center gap-2 pt-1 overflow-x-auto pb-1">
                {fotos.map((f, idx) => {
                  const isVid = /\.(mp4|webm|mov|mkv)$/i.test(f.src);
                  return (
                  <button
                    key={idx}
                  type="button"
                    onClick={() => {
                      setPhotoSelection({ buildingId: building.id, index: idx });
                    }}
                  aria-label={`Tampilkan ${isVid ? "video" : "foto"} ${idx + 1} dari ${fotos.length}`}
                  aria-pressed={idx === activePhotoIdx}
                  className={`w-16 h-12 shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer relative bg-overlay ${
                      idx === activePhotoIdx
                        ? "border-accent scale-105 shadow-md"
                        : "border-outline opacity-60 hover:opacity-100"
                    }`}
                  >
                    {isVid ? (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-accent-strong font-mono">
                        ▶ VIDEO
                      </div>
                    ) : (
                      <img src={f.src} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Editorial Story & Legal Metadata */}
          <div className="lg:col-span-7 space-y-5 relative">
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-widest text-accent flex flex-wrap items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ARSIP WARISAN ARSITEKTUR GPIB</span>
                {eraInfo && (
                  <span className="px-2 py-0.5 rounded-full border border-accent/30 bg-accent/10 text-[10px] text-accent-strong">
                    {eraInfo.centuryLabel} · {eraInfo.styleLabel}
                  </span>
                )}
              </div>
              <h2 id="building-exhibition-title" className="text-2xl sm:text-4xl font-serif font-bold text-ink leading-tight">
                {building.nama}
              </h2>
            </div>

            {/* Narrative Box */}
            <div className="p-5 sm:p-6 rounded-2xl border border-outline bg-surface/90 shadow-inner space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-widest text-accent flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Sejarah & Karakteristik Bangunan</span>
              </div>
              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed font-light">
                {building.narasi ||
                  `${building.nama} merupakan salah satu bangunan cagar budaya bersejarah di lingkungan Gereja Protestan di Indonesia bagian Barat (GPIB) yang memiliki nilai penting bagi sejarah perkembangan gereja, arsitektur kolonial, dan warisan budaya nasional.`}
              </p>
            </div>

            {/* Key Historical Attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl border border-outline bg-surface flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-accent/15 text-accent">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                    Tahun / Masa Didirikan
                  </div>
                  <div className="text-base font-serif font-bold text-ink mt-0.5">
                    {building.didirikan || "Era Kolonial"}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-outline bg-surface flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-status-provincial/15 text-status-provincial">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                    Tanggal Penetapan SK
                  </div>
                  <div className="text-base font-serif font-bold text-ink mt-0.5">
                    {building.tglSK || "Terdaftar Resmi"}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2 p-4 rounded-2xl border border-outline bg-surface flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-status-city/15 text-status-city">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                    Surat Keputusan (SK) Cagar Budaya
                  </div>
                  <div className="text-sm font-semibold text-ink mt-0.5 break-words">
                    {building.sk || "Dokumen SK Inventaris Cagar Budaya"}
                  </div>
                </div>
              </div>
            </div>

            {/* Location & Interactive Map Links */}
            <div className="p-5 rounded-2xl border border-outline bg-surface space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-accent flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Lokasi & Koordinat Geografis</span>
                </span>
                {building.lat && building.lng && (
                  <span className="text-[11px] font-mono text-status-city flex items-center gap-1 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-status-city" />
                    {building.lat.toFixed(4)}, {building.lng.toFixed(4)}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-ink-secondary">
                {building.alamat || "Alamat lengkap terdaftar dalam inventaris GPIB"}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                {building.lat && building.lng && onFocusOnMap && (
                  <button
                    onClick={() => {
                      onFocusOnMap(building.id);
                      handleClose();
                    }}
                    className="px-4 py-2 rounded-xl bg-accent text-accent-contrast font-semibold text-xs hover:brightness-110 flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-accent/20"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Sorot di Peta Nusantara</span>
                  </button>
                )}

                {building.lat && building.lng && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${building.lat},${building.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl border border-outline bg-surface hover:border-accent text-ink-secondary hover:text-accent-strong text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Buka Google Maps</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className="px-4 py-2 rounded-xl border border-outline bg-surface hover:border-accent text-ink-secondary hover:text-accent-strong text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedId === building.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-status-city" />
                      <span className="text-status-city font-semibold">Tautan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Salin Tautan</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl border border-status-city/40 bg-status-city/10 hover:bg-status-city/20 text-status-city-strong text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Bagikan WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer Navigation between Monuments */}
        <div className="shrink-0 px-3 sm:px-6 pt-3 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-outline bg-surface flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={handlePrevBuilding}
            className="min-w-0 flex-1 px-2 sm:px-4 py-2 rounded-xl border border-outline bg-surface hover:border-accent text-xs text-ink-secondary hover:text-accent-strong flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-accent" />
            <div className="min-w-0 text-left">
              <div className="text-[9px] font-mono text-ink-muted uppercase">Sebelumnya</div>
              <div className="font-semibold text-ink truncate">
                <span className="sm:hidden">#{padNumber(prevBuilding.no)}</span>
                <span className="hidden sm:inline">#{padNumber(prevBuilding.no)} {prevBuilding.nama}</span>
              </div>
            </div>
          </button>

          <div className="hidden sm:block text-[11px] font-mono text-ink-muted">
            Gunakan tombol panah <kbd className="px-1.5 py-0.5 rounded bg-surface border border-outline text-accent">←</kbd>{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-surface border border-outline text-accent">→</kbd> untuk berpindah monumen
          </div>

          <button
            type="button"
            onClick={handleNextBuilding}
            className="min-w-0 flex-1 px-2 sm:px-4 py-2 rounded-xl border border-outline bg-surface hover:border-accent text-xs text-ink-secondary hover:text-accent-strong flex items-center justify-end gap-1.5 sm:gap-2 transition-all cursor-pointer"
          >
            <div className="min-w-0 text-right">
              <div className="text-[9px] font-mono text-ink-muted uppercase">Berikutnya</div>
              <div className="font-semibold text-ink truncate">
                <span className="sm:hidden">#{padNumber(nextBuilding.no)}</span>
                <span className="hidden sm:inline">#{padNumber(nextBuilding.no)} {nextBuilding.nama}</span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-accent" />
          </button>
        </div>
      </div>
    </div>
  );
}

