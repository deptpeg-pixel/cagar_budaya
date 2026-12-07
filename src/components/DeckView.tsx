"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  ArrowUpDown,
  BookOpen,
  Calendar,
  FileText,
  ExternalLink,
  Info,
  Share2
} from "lucide-react";
import { CagarBudayaItem, CagarBudayaStatus, FotoBangunan } from "@/lib/types";
import { getStatusBadgeClass, getStatusColor, padNumber } from "@/lib/utils";
import { getEraInfo, resolveSkStatus } from "@/lib/heritage-helpers";
import { typography } from "@/lib/design-tokens/typography";
import MapInteractive from "./MapInteractive";
import LightboxModal from "./LightboxModal";
import ArchImage from "./ArchImage";
import SkStatusBadge from "./SkStatusBadge";

interface DeckViewProps {
  items: CagarBudayaItem[];
  currentSlideIndex: number;
  onSlideChange: (index: number) => void;
  onOpenOverview: () => void;
}

const STATUS_LIST: CagarBudayaStatus[] = ["Nasional", "Provinsi", "Kota", "Kabupaten"];

export default function DeckView({
  items,
  currentSlideIndex,
  onSlideChange,
  onOpenOverview,
}: DeckViewProps) {
  // Sort state for Ledger table
  const [sortKey, setSortKey] = useState<keyof CagarBudayaItem>("no");
  const [sortDir, setSortDir] = useState<1 | -1>(1);

  // Filter state for Stats slide
  const [statFilter, setStatFilter] = useState<CagarBudayaStatus | null>(null);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxFotos, setLightboxFotos] = useState<FotoBangunan[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [lightboxTitle, setLightboxTitle] = useState("");

  // Map focus state
  const [focusedBuildingId, setFocusedBuildingId] = useState<string | null>(null);

  // Total slides: Cover (0), Buildings (1 ... items.length), Map (items.length + 1), Ledger (items.length + 2), Stats (items.length + 3), Penutup (items.length + 4)
  const totalSlides = 1 + items.length + 4;

  // Keyboard navigation
  const handleNext = useCallback(() => {
    if (currentSlideIndex < totalSlides - 1) {
      onSlideChange(currentSlideIndex + 1);
    }
  }, [currentSlideIndex, totalSlides, onSlideChange]);

  const handlePrev = useCallback(() => {
    if (currentSlideIndex > 0) {
      onSlideChange(currentSlideIndex - 1);
    }
  }, [currentSlideIndex, onSlideChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        onSlideChange(0);
      } else if (e.key === "End") {
        e.preventDefault();
        onSlideChange(totalSlides - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onSlideChange, totalSlides]);

  // Jump to specific building slide
  const jumpToBuilding = (no: number) => {
    const index = items.findIndex((b) => b.no === no);
    if (index >= 0) {
      onSlideChange(1 + index);
    }
  };

  // Sorted items for ledger table
  const sortedItems = useMemo(() => {
    const arr = [...items];
    arr.sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      if (typeof va === "number" && typeof vb === "number") {
        return (va - vb) * sortDir;
      }
      return String(va || "").localeCompare(String(vb || ""), "id") * sortDir;
    });
    return arr;
  }, [items, sortKey, sortDir]);

  const handleSort = (key: keyof CagarBudayaItem) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(1);
    }
  };

  // Open Lightbox for current building
  const openBuildingLightbox = (item: CagarBudayaItem, idx: number = 0) => {
    if (item.fotos && item.fotos.length > 0) {
      setLightboxFotos(item.fotos);
      setLightboxIdx(idx);
      setLightboxTitle(item.nama);
      setLightboxOpen(true);
    }
  };

  // Progress percentage
  const progressPercent = Math.min(
    100,
    Math.round(((currentSlideIndex + 1) / totalSlides) * 100)
  );

  return (
    <div className="relative min-h-[calc(100dvh-4rem)] flex flex-col justify-between overflow-x-clip">
      {/* Top Slide Progress Line */}
      <div className="w-full h-1 bg-outline/60 sticky top-[calc(var(--public-header-height))] z-30">
        <div
          className="h-full bg-gradient-to-r from-accent via-accent-strong to-accent transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Slide Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5 pb-8 sm:p-6 md:p-8 flex items-center justify-center">
        {/* ==================== SLIDE 0: COVER ==================== */}
        {currentSlideIndex === 0 && (
          <div className="w-full py-4 sm:py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center animate-fade-in">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/40 bg-accent/10 text-accent-strong text-[11px] font-mono uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-accent" />
                Tur Sejarah Arsitektur &amp; Iman
              </div>

              <h1 className={typography.styles.heroTitle}>
                Cagar Budaya <br />
                <span className="shimmer-gold italic font-normal">
                  GPIB Nusantara
                </span>
              </h1>

              <div className="w-16 h-0.5 bg-accent" />

              <p className="text-sm sm:text-base text-ink-secondary leading-relaxed max-w-xl font-light">
                Menyusuri secara berurutan{" "}
                <strong className="text-ink font-semibold">
                  {items.length} bangunan bersejarah GPIB
                </strong>{" "}
                — dari kisah pendirian, ciri arsitektur lintas abad, status penetapan,
                hingga dokumentasi foto dan peta sebarannya di Indonesia.
              </p>

              {/* Meta Stats Badges */}
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-accent-strong">
                  ✦ {padNumber(items.length)} SITUS BERSEJARAH
                </span>
                <span className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-ink-secondary">
                  NASIONAL · PROVINSI · KOTA · KABUPATEN
                </span>
                <span className="px-3 py-1.5 rounded-lg border border-outline bg-surface text-status-provincial">
                  ● {items.filter((b) => b.lat && b.lng).length} TITIK PETA
                </span>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSlideChange(items.length + 2)}
                  className="px-4 py-2.5 rounded-xl border border-outline bg-surface hover:border-accent text-ink text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-accent" />
                  <span>Daftar Isi Tabel</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSlideChange(items.length + 1)}
                  className="px-4 py-2.5 rounded-xl border border-outline bg-surface hover:border-status-provincial text-ink text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
                >
                  <MapPin className="w-4 h-4 text-status-provincial" />
                  <span>Peta Sebaran</span>
                </button>
              </div>

              <div className="hidden md:block text-[11px] font-mono text-ink-muted pt-1">
                PETUNJUK: TEKAN TOMBOL PANAH [←] [→] PADA PAPAN KETIK UNTUK NAVIGASI
              </div>
            </div>

            {/* Right Architectural Graphic */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-52 h-64 sm:w-72 sm:h-88 lg:w-80 lg:h-96 arch-frame p-5 sm:p-6 flex flex-col items-center justify-center text-center">
                <svg className="w-full h-full text-accent opacity-80" viewBox="0 0 400 520" fill="none">
                  <path d="M60 500V240C60 120 140 40 200 40s140 80 140 200v260" stroke="currentColor" strokeWidth="2" />
                  <path d="M100 500V250c0-100 55-166 100-166s100 66 100 166v250" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
                  <path d="M150 500V320c0-60 22-96 50-96s50 36 50 96v180" stroke="currentColor" strokeWidth="1" opacity="0.4" />
                  <circle cx="200" cy="150" r="22" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
                  <path d="M200 8v30M186 21h28M20 500h360" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <div className="absolute bottom-3.5 text-[9px] sm:text-[10px] font-mono text-accent uppercase tracking-widest">
                  DEO GLORIA · GPIB
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== SLIDE: DAFTAR ISI / LEDGER ==================== */}
        {currentSlideIndex === items.length + 2 && (
          <div className="w-full py-4 space-y-4 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-outline pb-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-accent">
                  Daftar Isi Lengkap
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink">
                  Daftar Status Bangunan Cagar Budaya
                </h2>
              </div>
              <div className="text-xs text-ink-secondary font-mono">
                {items.length} Bangunan Terdata · Klik baris untuk membuka slide
              </div>
            </div>

            {/* Table Container */}
            <div className="w-full overflow-x-auto border border-outline rounded-xl bg-surface shadow-xl max-h-[60vh]">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-raised text-accent-strong sticky top-0 z-10 border-b border-outline font-mono text-[11px]">
                  <tr>
                    <th 
                      onClick={() => handleSort("no")}
                      className="py-3 px-3 cursor-pointer hover:bg-surface-raised w-12 text-center"
                    >
                      <div className="flex items-center justify-center gap-1">
                        <span>No</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-muted" />
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort("nama")}
                      className="py-3 px-3 cursor-pointer hover:bg-surface-raised"
                    >
                      <div className="flex items-center gap-1">
                        <span>Nama Jemaat</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-muted" />
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort("didirikan")}
                      className="py-3 px-3 cursor-pointer hover:bg-surface-raised"
                    >
                      <div className="flex items-center gap-1">
                        <span>Dibangun</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-muted" />
                      </div>
                    </th>
                    <th 
                      onClick={() => handleSort("status")}
                      className="py-3 px-3 cursor-pointer hover:bg-surface-raised"
                    >
                      <div className="flex items-center gap-1">
                        <span>Status</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-muted" />
                      </div>
                    </th>
                    <th className="py-3 px-3">Surat Keputusan (SK)</th>
                    <th 
                      onClick={() => handleSort("tglSK")}
                      className="py-3 px-3 cursor-pointer hover:bg-surface-raised"
                    >
                      <div className="flex items-center gap-1">
                        <span>Tanggal SK</span>
                        <ArrowUpDown className="w-3 h-3 text-ink-muted" />
                      </div>
                    </th>
                    <th className="py-3 px-3">Alamat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {sortedItems.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => jumpToBuilding(b.no)}
                      className="hover:bg-surface-raised cursor-pointer transition-colors group text-ink-secondary"
                    >
                      <td className="py-2.5 px-3 font-mono text-center text-accent group-hover:font-bold">
                        {padNumber(b.no)}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-ink group-hover:text-accent-strong">
                        {b.nama}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-ink-secondary">
                        {b.didirikan || "—"}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusBadgeClass(
                            b.status
                          )}`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-ink-secondary max-w-xs">
                        <SkStatusBadge item={b} compact />
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-ink-secondary">
                        {b.showSkPublic && b.tglSK ? b.tglSK : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-ink-secondary max-w-xs truncate">
                        {b.alamat || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== SLIDE: PETA SEBARAN ==================== */}
        {currentSlideIndex === items.length + 1 && (
          <div className="w-full py-4 space-y-4 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-outline pb-3">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-status-provincial">
                  Peta Interaktif
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink">
                  Peta Sebaran Cagar Budaya GPIB
                </h2>
              </div>

              {/* Status Legend */}
              <div className="flex flex-nowrap items-center justify-between sm:justify-start gap-1 sm:gap-2 overflow-x-auto scrollbar-none text-[10px] sm:text-[11px] font-mono">
                {STATUS_LIST.map((st) => (
                  <span
                    key={st}
                    className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-surface border border-outline whitespace-nowrap shrink-0"
                  >
                    <span
                      className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: getStatusColor(st) }}
                    />
                    <span className="text-ink-secondary">{st.toUpperCase()}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Map Container */}
            <MapInteractive
              items={items}
              focusedBuildingId={focusedBuildingId}
              onSelectBuilding={(id) => {
                const b = items.find((x) => x.id === id);
                if (b) jumpToBuilding(b.no);
              }}
              height="clamp(320px, 52dvh, 500px)"
            />

            <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
              <span>SUMBER PETA: OPENSTREETMAP · KLIK MARKER UNTUK MELIHAT RINGKASAN & FOTO</span>
              <span>TOTAL TITIK TERPETAKAN: {items.filter((b) => b.lat && b.lng).length} DARI {items.length}</span>
            </div>
          </div>
        )}

        {/* ==================== SLIDES 1..N: BUILDING DETAIL ==================== */}
        {currentSlideIndex >= 1 && currentSlideIndex <= items.length && (() => {
          const bIndex = currentSlideIndex - 1;
          const b = items[bIndex];
          if (!b) return null;

          const hasPhotos = b.fotos && b.fotos.length > 0;
          const currentPhoto = hasPhotos ? b.fotos[b.mainIdx || 0] || b.fotos[0] : null;

          return (
            <div className="w-full py-4 animate-fade-in space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Architectural Arch Photo Frame */}
                <div className="lg:col-span-5 space-y-3">
                  <div
                    onClick={() => hasPhotos && openBuildingLightbox(b, b.mainIdx || 0)}
                    className={`relative w-full aspect-[4/4.6] arch-frame gold-glow-animated group ${
                      hasPhotos ? "cursor-pointer" : ""
                    }`}
                  >
                    {/* Image / Placeholder */}
                    <div className="absolute inset-0 z-0">
                      <ArchImage
                        src={currentPhoto?.src}
                        title={b.nama}
                        no={b.no}
                        status={b.status}
                        didirikan={b.didirikan}
                      />
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-overlay/80 to-transparent pointer-events-none" />
                    </div>

                    {/* Classic Bottom-Centered Plaque Badge (Never clipped by arch!) */}
                    <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-1 rounded-full bg-accent text-accent-contrast text-[10px] font-mono tracking-widest font-bold uppercase shadow-lg">
                      NO. {padNumber(b.no)} · {b.status}
                    </div>
                  </div>

                  {/* Caption Outside Arch Frame (Never covers photo or gets clipped!) */}
                  {currentPhoto?.cap && (
                    <div className="bg-surface border border-outline rounded-xl p-3 text-center text-xs font-serif italic text-accent-strong">
                      “{currentPhoto.cap}”
                    </div>
                  )}

                  {/* Filmstrip thumbnails if multiple photos */}
                  {b.fotos && b.fotos.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto py-1">
                      {b.fotos.map((foto, fIdx) => {
                        const isVideo = /\.(mp4|webm|mov|mkv)(\?.*)?$/i.test(
                          foto.src
                        );
                        return (
                          <button
                            key={fIdx}
                            type="button"
                            onClick={() => openBuildingLightbox(b, fIdx)}
                            className="w-14 h-14 rounded-lg border border-outline hover:border-accent overflow-hidden flex-shrink-0 cursor-pointer bg-surface-raised"
                          >
                            {isVideo ? (
                              <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-accent bg-surface-raised">
                                ▶ VIDEO
                              </div>
                            ) : (
                              <img
                                src={foto.src}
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

                {/* Right Column: Historical Narrative & Data Grid */}
                <div className="lg:col-span-7 space-y-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-accent uppercase tracking-wider">
                        Inventaris Cagar Budaya #{padNumber(b.no)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusBadgeClass(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                      {(() => {
                        const era = getEraInfo(b.tahunDidirikan, b.didirikan, b.eraArsitektur);
                        return era ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono border border-accent/30 bg-accent/10 text-accent-strong">
                            {era.centuryLabel} · {era.styleLabel}
                          </span>
                        ) : null;
                      })()}
                    </div>

                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-ink tracking-tight">
                      {b.nama}
                    </h2>
                  </div>

                  {/* Historical Narrative */}
                  <div className="p-4 rounded-xl border border-outline bg-surface space-y-2">
                    <div className="text-[11px] font-mono uppercase tracking-widest text-accent flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Narasi Sejarah & Arsitektur</span>
                    </div>
                    {b.narasi ? (
                      <p className="text-sm text-ink-secondary leading-relaxed font-light whitespace-pre-line">
                        {b.narasi}
                      </p>
                    ) : (
                      <p className="text-xs italic text-ink-muted">
                        Narasi sejarah belum ditambahkan. Admin dapat melengkapinya melalui panel admin.
                      </p>
                    )}
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl border border-outline bg-surface">
                      <div className="text-[10px] font-mono text-ink-muted uppercase mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-accent" />
                        <span>Dibangun / Didirikan</span>
                      </div>
                      <div className="font-semibold text-ink">
                        {b.didirikan || "—"}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-outline bg-surface">
                      <div className="text-[10px] font-mono text-ink-muted uppercase mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-status-provincial" />
                        <span>Status Penetapan SK</span>
                      </div>
                      <div className="font-semibold text-ink">
                        {b.showSkPublic && b.tglSK
                          ? b.tglSK
                          : resolveSkStatus(b) === "resmi"
                          ? "Tercatat di Arsip"
                          : resolveSkStatus(b) === "proses"
                          ? "Dalam Proses"
                          : "—"}
                      </div>
                    </div>

                    <div className="col-span-2 p-3 rounded-xl border border-outline bg-surface">
                      <div className="text-[10px] font-mono text-ink-muted uppercase mb-1.5 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-status-city" />
                        <span>Surat Keputusan (SK)</span>
                      </div>
                      <SkStatusBadge item={b} />
                    </div>

                    {b.ket && (
                      <div className="col-span-2 p-3 rounded-xl border border-outline bg-surface">
                        <div className="text-[10px] font-mono text-ink-muted uppercase mb-1 flex items-center gap-1">
                          <Info className="w-3 h-3 text-status-district" />
                          <span>Keterangan Tambahan</span>
                        </div>
                        <div className="text-ink-secondary text-xs">
                          {b.ket}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Address & Coordinates */}
                  <div className="p-4 rounded-xl border border-outline bg-surface space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-ink-secondary flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-status-provincial" />
                        <span>Lokasi & Koordinat</span>
                      </div>
                      {b.lat && b.lng && (
                        <span className="text-[10px] font-mono text-status-city">
                          ● Titik Terdaftar
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-ink">
                      {b.alamat || "Alamat belum tercatat lengkap"}
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-outline">
                      <div className="font-mono text-[11px] text-ink-muted">
                        {b.lat && b.lng ? `${b.lat}, ${b.lng}` : "Koordinat belum disetel"}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {b.lat && b.lng && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setFocusedBuildingId(b.id);
                                onSlideChange(items.length + 1); // Jump to map slide
                              }}
                              className="col-span-2 sm:col-span-1 min-h-9 px-3 py-1.5 rounded-lg bg-status-provincial/15 hover:bg-status-provincial/25 text-status-provincial-strong border border-status-provincial/40 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="sm:hidden">Lihat di Peta Sebaran</span>
                              <span className="hidden sm:inline">Peta Sebaran</span>
                            </button>
                            <a
                              href={`https://www.google.com/maps?q=${b.lat},${b.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-9 px-3 py-1.5 rounded-lg border border-outline bg-surface-raised hover:border-accent text-ink text-xs font-mono flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>Google Maps</span>
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const url = `${window.location.origin}/?monumen=${b.no}`;
                            const text = `*${b.nama}* (${b.status})\n${b.alamat || ""}\n\nLihat arsip Cagar Budaya GPIB:\n${url}`;
                            window.open(
                              `https://wa.me/?text=${encodeURIComponent(text)}`,
                              "_blank",
                              "noopener,noreferrer"
                            );
                          }}
                          className={`${
                            b.lat && b.lng ? "" : "col-span-2 sm:col-span-1"
                          } min-h-9 px-3 py-1.5 rounded-lg border border-status-city/40 bg-status-city/10 hover:bg-status-city/20 text-status-city-strong text-xs font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap`}
                        >
                          <Share2 className="w-3 h-3 shrink-0" />
                          <span className="sm:hidden">WhatsApp</span>
                          <span className="hidden sm:inline">Bagikan WA</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ==================== SLIDE: REKAPITULASI STATS ==================== */}
        {currentSlideIndex === items.length + 3 && (() => {
          const counts: Record<string, number> = {
            Nasional: 0,
            Provinsi: 0,
            Kota: 0,
            Kabupaten: 0,
          };
          items.forEach((b) => {
            if (counts[b.status] !== undefined) counts[b.status]++;
          });
          const total = items.length || 1;

          const filteredList = statFilter
            ? items.filter((b) => b.status === statFilter)
            : items;

          return (
            <div className="w-full py-4 space-y-6 animate-fade-in">
              <div className="border-b border-outline pb-4">
                <span className="text-xs font-mono uppercase tracking-widest text-status-city">
                  Rekapitulasi Data
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-ink">
                  Status Penetapan Cagar Budaya
                </h2>
                <p className="text-xs text-ink-secondary mt-1">
                  Klik pada bar status untuk memfilter daftar bangunan di bawahnya.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Status Bar Chart */}
                <div className="md:col-span-7 space-y-3">
                  {STATUS_LIST.map((st) => {
                    const count = counts[st] || 0;
                    const percent = Math.round((count / total) * 100);
                    const isSelected = statFilter === st;

                    return (
                      <div
                        key={st}
                        onClick={() =>
                          setStatFilter((prev) => (prev === st ? null : st))
                        }
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? "bg-surface-raised border-accent"
                            : "bg-surface border-outline hover:border-outline-strong"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono mb-2">
                          <span className="text-ink font-semibold flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: getStatusColor(st) }}
                            />
                            {st}
                          </span>
                          <span className="text-accent">
                            {count} Bangunan ({percent}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-surface-raised overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${percent}%`,
                              backgroundColor: getStatusColor(st),
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Total Counter Box */}
                <div className="md:col-span-5 flex flex-col justify-between p-6 rounded-2xl border border-accent/30 bg-gradient-to-br from-surface to-surface">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-widest text-accent">
                      Total Inventarisasi
                    </span>
                    <div className="text-5xl sm:text-6xl font-serif font-bold text-accent-strong my-2">
                      {padNumber(items.length)}
                    </div>
                    <div className="text-xs text-ink-secondary leading-relaxed">
                      Gedung & situs bersejarah GPIB yang terdaftar dan terdokumentasi
                      sebagai cagar budaya oleh instansi berwenang.
                    </div>
                  </div>

                  {statFilter && (
                    <button
                      onClick={() => setStatFilter(null)}
                      className="mt-4 px-3 py-1.5 rounded-lg border border-outline-strong bg-surface-raised text-xs text-accent-strong hover:bg-surface-raised transition-colors"
                    >
                      ✕ Reset Filter: Tampilkan Semua ({items.length})
                    </button>
                  )}
                </div>
              </div>

              {/* Filtered Building Mini List */}
              <div className="p-4 rounded-xl border border-outline bg-surface">
                <div className="text-xs font-mono text-ink-secondary mb-3 flex items-center justify-between">
                  <span>
                    Daftar {statFilter ? `Status ${statFilter}` : "Seluruh Bangunan"} ({filteredList.length})
                  </span>
                  <span className="text-[10px]">Klik untuk membuka slide bangunan</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                  {filteredList.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => jumpToBuilding(b.no)}
                      className="p-2 rounded-lg bg-surface border border-outline hover:border-accent cursor-pointer text-xs flex items-center justify-between gap-2 group transition-colors"
                    >
                      <span className="truncate text-ink-secondary group-hover:text-accent-strong">
                        <strong className="text-accent font-mono mr-1">
                          #{padNumber(b.no)}
                        </strong>
                        {b.nama}
                      </span>
                      <ExternalLink className="w-3 h-3 text-ink-muted group-hover:text-accent flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ==================== SLIDE: PENUTUP ==================== */}
        {currentSlideIndex === totalSlides - 1 && (
          <div className="w-full py-12 text-center max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/15 border border-accent/40 flex items-center justify-center text-accent-strong">
              <svg width="32" height="40" viewBox="0 0 17 22" fill="none">
                <path d="M1.5 21V10C1.5 4.5 5 1.5 8.5 1.5 12 1.5 15.5 4.5 15.5 10V21" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8.5 21v-6" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-widest text-accent">
                Dokumentasi & Preservasi
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-ink">
                Melestarikan Warisan Sejarah GPIB
              </h2>
            </div>

            <p className="text-sm text-ink-secondary leading-relaxed">
              Setiap gedung gereja cagar budaya adalah saksi perjalanan iman, sejarah
              arsitektur, dan kontribusi nyata Gereja Protestan di Indonesia bagian
              Barat bagi bangsa dan masyarakat Indonesia.
            </p>

            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onSlideChange(0)}
                className="px-5 py-2.5 rounded-xl bg-accent text-accent-contrast font-semibold text-sm hover:brightness-110 shadow-lg cursor-pointer transition-all"
              >
                ↺ Kembali ke Awal
              </button>
              <button
                onClick={() => onSlideChange(1)}
                className="px-5 py-2.5 rounded-xl border border-outline bg-surface hover:border-accent text-ink text-sm cursor-pointer transition-all"
              >
                Daftar Isi Lengkap
              </button>
            </div>

            <div className="text-[11px] font-mono text-ink-muted pt-8 border-t border-outline">
              CAGAR BUDAYA GPIB · DEPARTEMEN DOKUMENTASI & INVENTARISASI
            </div>
          </div>
        )}
      </main>

      {/* Slide Navigation Dock (Positioned above mobile bottom nav on < md) */}
      <footer className="w-full border-t border-outline bg-surface/95 backdrop-blur-md px-3 sm:px-4 py-2.5 sm:py-3 sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Prev Button */}
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentSlideIndex === 0}
            aria-label="Slide sebelumnya"
            className="px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg border border-outline bg-surface text-ink-secondary hover:border-accent hover:text-accent-strong disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-mono transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          {/* Slide Indicator & Overview Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenOverview}
              className="text-[11px] sm:text-xs font-mono text-accent-strong bg-surface-raised border border-outline-strong px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-md hover:bg-surface-hover transition-colors cursor-pointer whitespace-nowrap"
              title="Klik untuk membuka ringkasan seluruh situs"
            >
              Slide {padNumber(currentSlideIndex + 1)} / {padNumber(totalSlides)}
            </button>
          </div>

          {/* Next Button */}
          <button
            type="button"
            onClick={handleNext}
            disabled={currentSlideIndex === totalSlides - 1}
            aria-label="Slide berikutnya"
            className="px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg border border-outline bg-surface text-ink-secondary hover:border-accent hover:text-accent-strong disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-mono transition-colors cursor-pointer"
          >
            <span>Berikutnya</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* Lightbox Modal */}
      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        fotos={lightboxFotos}
        initialIndex={lightboxIdx}
        buildingTitle={lightboxTitle}
      />
    </div>
  );
}

