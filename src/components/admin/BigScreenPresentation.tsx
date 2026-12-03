"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { 
  X, 
  Maximize2, 
  Minimize2, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Calendar, 
  FileText, 
  Edit3, 
  BarChart3, 
  Sparkles,
  Clock,
  ShieldCheck,
  Building2
} from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { STATUS_LIST } from "@/lib/heritage-helpers";
import { getStatusBadgeClass, getStatusColor, padNumber } from "@/lib/utils";
import MapInteractive from "@/components/MapInteractive";
import ArchImage from "@/components/ArchImage";

interface BigScreenPresentationProps {
  items: CagarBudayaItem[];
  onClose: () => void;
  onEditItem: (item: CagarBudayaItem) => void;
}

type BigScreenTab = "spotlight" | "warroom" | "map";

export default function BigScreenPresentation({
  items,
  onClose,
  onEditItem,
}: BigScreenPresentationProps) {
  const [activeTab, setActiveTab] = useState<BigScreenTab>("spotlight");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [photoIndex, setPhotoIndex] = useState(0);

  // Digital clock for live big screen
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZoneName: "short",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Current building
  const currentBuilding = items[currentIndex] || items[0];

  // Auto-play presentation tour
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
      setPhotoIndex(0);
    }, 8000);
    return () => clearInterval(timer);
  }, [isPlaying, items.length]);

  // Keyboard navigation
  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
    setPhotoIndex(0);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
    setPhotoIndex(0);
  }, [items.length]);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "p" || e.key === "P") {
        setIsPlaying((prev) => !prev);
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onClose, toggleFullscreen]);

  // Status analytics
  const analytics = useMemo(() => {
    const statusCounts: Record<string, number> = Object.fromEntries(
      STATUS_LIST.map((st) => [st, 0])
    );
    let withPhoto = 0;
    let withCoords = 0;

    const centuries: Record<string, number> = {
      "Abad 17 (< 1700)": 0,
      "Abad 18 (1700-1799)": 0,
      "Abad 19 (1800-1899)": 0,
      "Abad 20 (1900+)": 0,
    };

    items.forEach((b) => {
      if (statusCounts[b.status] !== undefined) statusCounts[b.status]++;
      if (b.fotos && b.fotos.length > 0) withPhoto++;
      if (b.lat && b.lng) withCoords++;

      const year = b.tahunDidirikan;
      if (year) {
        if (year < 1700) centuries["Abad 17 (< 1700)"]++;
        else if (year < 1800) centuries["Abad 18 (1700-1799)"]++;
        else if (year < 1900) centuries["Abad 19 (1800-1899)"]++;
        else centuries["Abad 20 (1900+)"]++;
      }
    });

    return {
      statusCounts,
      withPhoto,
      withCoords,
      centuries,
    };
  }, [items]);

  const hasPhotos = Boolean(currentBuilding?.fotos && currentBuilding.fotos.length > 0);
  const currentPhoto = hasPhotos && currentBuilding ? currentBuilding.fotos[photoIndex] || currentBuilding.fotos[0] : null;

  return (
    <div className="fixed inset-0 z-50 warroom-bg text-ink flex flex-col overflow-hidden select-none animate-fade-in font-sans">
      {/* ================= TOP EXECUTIVE BAR ================= */}
      <header className="min-h-14 px-3 py-2 sm:px-6 border-b border-outline bg-surface/95 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 sm:gap-4 z-20 flex-shrink-0">
        {/* Left Crest & Live Badge */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-gradient-to-br from-accent/30 to-surface-hover/20 border border-accent/60 flex items-center justify-center text-accent-strong shadow-lg shadow-accent/20">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-xs sm:text-sm tracking-wide text-ink shimmer-gold truncate">
                CAGAR BUDAYA GPIB
              </span>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-accent/20 text-accent-strong border border-accent/40 text-[9px] font-mono tracking-widest font-bold shrink-0">
                BIG SCREEN SUITE
              </span>
            </div>
            <div className="text-[10px] font-mono text-ink-secondary flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-status-city animate-pulse shrink-0" />
              <span className="hidden md:inline truncate">PRESIDIUM & DEWAN KURATOR ARSIP</span>
              <span className="hidden md:inline">•</span>
              <span className="text-accent-strong flex items-center gap-1 whitespace-nowrap">
                <Clock className="w-3 h-3 text-accent shrink-0" />
                {currentTime}
              </span>
            </div>
          </div>
        </div>

        {/* Center Presentation Mode Switcher */}
        <div className="order-3 w-full lg:order-none lg:w-auto flex items-center bg-surface border border-outline rounded-xl p-1 shadow-inner overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab("spotlight")}
            className={`flex-1 lg:flex-none whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${
              activeTab === "spotlight"
                ? "bg-gradient-to-r from-accent to-accent text-accent-contrast shadow-md shadow-accent/30 font-bold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Teater Spotlight</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("warroom")}
            className={`flex-1 lg:flex-none whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${
              activeTab === "warroom"
                ? "bg-gradient-to-r from-accent to-accent text-accent-contrast shadow-md shadow-accent/30 font-bold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>War Room Analitik</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("map")}
            className={`flex-1 lg:flex-none whitespace-nowrap px-3 sm:px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${
              activeTab === "map"
                ? "bg-gradient-to-r from-accent to-accent text-accent-contrast shadow-md shadow-accent/30 font-bold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Radar Sebaran GPS</span>
          </button>
        </div>

        {/* Right Tools & Controls */}
        <div className="flex items-center gap-2">
          {activeTab === "spotlight" && (
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                isPlaying
                  ? "bg-status-city/20 border-status-city/60 text-status-city-strong"
                  : "bg-surface-raised border-outline text-ink-secondary hover:border-accent"
              }`}
              title="Auto-play tur presentasi setiap 8 detik (P)"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 text-status-city" /> : <Play className="w-3.5 h-3.5 text-accent" />}
              <span>{isPlaying ? "Tur Berjalan" : "Auto-Tur"}</span>
            </button>
          )}

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-surface-raised hover:bg-surface-raised text-ink-secondary hover:text-accent-strong border border-outline transition-colors cursor-pointer"
            title="Layar Penuh (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-danger-surface hover:bg-danger-surface text-danger border border-danger/40 transition-colors cursor-pointer"
            title="Tutup Mode Layar Lebar (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ================= MAIN PRESENTATION CANVAS ================= */}
      <main className="flex-1 overflow-y-auto lg:overflow-hidden relative p-4 sm:p-6 lg:p-8 flex flex-col justify-between">
        {/* VIEW 1: SPOTLIGHT TEATER (BIG WOW CINEMATIC ARCH) */}
        {activeTab === "spotlight" && currentBuilding && (
          <div className="lg:h-full flex flex-col justify-between max-w-7xl mx-auto w-full gap-5 lg:gap-6 animate-fade-in">
            {/* Top Spotlight Theater Body */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-h-0">
              {/* Left Column: Monumental Arch Visual */}
              <div className="lg:col-span-5 lg:h-full flex flex-col items-center justify-center relative space-y-3">
                <div className="relative w-full max-w-sm sm:max-w-md h-[280px] sm:h-[360px] lg:h-[400px] arch-frame gold-glow-animated group transition-all duration-700">
                  {/* Main Image View */}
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

                  {/* Classic Bottom-Centered Plaque (Never clipped by arch!) */}
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-1 rounded-full bg-accent text-accent-contrast text-xs font-mono tracking-widest font-bold uppercase shadow-lg">
                    NO. {padNumber(currentBuilding.no)} · {currentBuilding.status}
                  </div>
                </div>

                {/* Caption & Navigation Outside Arch Frame */}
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
                          onClick={() => setPhotoIndex(pIdx)}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            pIdx === photoIndex ? "w-5 bg-accent" : "w-2 bg-surface-hover"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: High-Impact Typography & Narrative */}
              <div className="lg:col-span-7 space-y-5 h-full flex flex-col justify-center">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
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
                  <div className="text-[11px] font-mono uppercase tracking-widest text-accent flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Narasi Sejarah & Arsitektur</span>
                    </span>
                    <button
                      onClick={() => onEditItem(currentBuilding)}
                      className="px-2.5 py-1 rounded bg-accent/20 hover:bg-accent text-accent-strong hover:text-accent-contrast border border-accent/50 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit Langsung (Live)</span>
                    </button>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed font-light max-h-36 overflow-y-auto">
                    {currentBuilding.narasi || "Narasi sejarah gedung belum dilengkapi. Klik tombol 'Edit Langsung' untuk menambahkan keterangan arsitektur dan sejarah berdirinya."}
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
                        KOORDINAT: {currentBuilding.lat && currentBuilding.lng ? `${currentBuilding.lat}, ${currentBuilding.lng}` : "BELUM DISET"}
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
                onClick={handlePrev}
                className="p-3 rounded-xl border border-outline bg-surface hover:bg-accent hover:text-accent-contrast text-ink transition-all cursor-pointer flex-shrink-0"
                title="Bangunan Sebelumnya (←)"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Ticker Cards */}
              <div className="flex-1 overflow-x-auto flex items-center gap-2.5 py-1 scrollbar-none">
                {items.map((b, idx) => {
                  const isCur = idx === currentIndex;
                  const thumb = b.fotos && b.fotos.length > 0 ? b.fotos[0].src : null;

                  return (
                    <div
                      key={b.id}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setPhotoIndex(0);
                      }}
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
                            <img src={thumb} alt="" className="w-full h-full object-cover" />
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
                onClick={handleNext}
                className="p-3 rounded-xl border border-outline bg-surface hover:bg-accent hover:text-accent-contrast text-ink transition-all cursor-pointer flex-shrink-0"
                title="Bangunan Berikutnya (→)"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* VIEW 2: WAR ROOM EXECUTIVE ANALYTICS */}
        {activeTab === "warroom" && (
          <div className="h-full max-w-7xl mx-auto w-full flex flex-col justify-between gap-6 overflow-y-auto animate-fade-in">
            {/* 4 Big Impact KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-6 rounded-2xl border border-accent/40 bg-gradient-to-br from-surface to-surface shadow-xl relative overflow-hidden">
                <div className="text-xs font-mono uppercase tracking-widest text-accent">
                  Total Bangunan Cagar Budaya
                </div>
                <div className="text-5xl sm:text-6xl font-serif font-bold text-accent-strong my-2">
                  {padNumber(items.length)}
                </div>
                <p className="text-xs text-ink-secondary">
                  100% Gedung GPIB terverifikasi dalam inventarisasi
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-accent/30 bg-surface shadow-lg">
                <div className="text-xs font-mono uppercase tracking-widest text-accent">
                  Peringkat Nasional
                </div>
                <div className="text-5xl sm:text-6xl font-serif font-bold text-accent my-2">
                  {analytics.statusCounts["Nasional"]}
                </div>
                <p className="text-xs text-ink-secondary">
                  Ditetapkan langsung melalui Keputusan Menteri
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-status-provincial/30 bg-surface shadow-lg">
                <div className="text-xs font-mono uppercase tracking-widest text-status-provincial">
                  Titik Peta GPS Terdaftar
                </div>
                <div className="text-5xl sm:text-6xl font-serif font-bold text-status-provincial-strong my-2">
                  {analytics.withCoords}
                </div>
                <p className="text-xs text-ink-secondary">
                  Koordinat geografis akurat siap visualisasi
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-status-city/30 bg-surface shadow-lg">
                <div className="text-xs font-mono uppercase tracking-widest text-status-city">
                  Berkas Foto Terdokumentasi
                </div>
                <div className="text-5xl sm:text-6xl font-serif font-bold text-status-city-strong my-2">
                  {analytics.withPhoto}
                </div>
                <p className="text-xs text-ink-secondary">
                  Tersimpan di Supabase Cloud Storage
                </p>
              </div>
            </div>

            {/* Century / Historical Era Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Status Breakdown Bar Gauges */}
              <div className="p-6 rounded-2xl border border-outline bg-surface/90 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-outline pb-3">
                  <span className="font-serif font-bold text-lg text-ink">
                    Pembagian Kategori Penetapan
                  </span>
                  <span className="text-xs font-mono text-accent">
                    REGULASI RESMI
                  </span>
                </div>

                <div className="space-y-3">
                  {STATUS_LIST.map((st) => {
                    const count = analytics.statusCounts[st] || 0;
                    const pct = Math.round((count / (items.length || 1)) * 100);
                    return (
                      <div key={st} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-ink font-semibold">{st}</span>
                          <span className="text-accent">{count} Bangunan ({pct}%)</span>
                        </div>
                        <div className="w-full h-3 rounded-full bg-surface-raised overflow-hidden p-0.5">
                          <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: getStatusColor(st),
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Century / Era Timeline */}
              <div className="p-6 rounded-2xl border border-outline bg-surface/90 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-outline pb-3">
                  <span className="font-serif font-bold text-lg text-ink">
                    Rentang Era Berdirinya Bangunan
                  </span>
                  <span className="text-xs font-mono text-status-city">
                    SEJARAH NUSANTARA
                  </span>
                </div>

                <div className="space-y-3">
                  {Object.entries(analytics.centuries).map(([era, count]) => {
                    const pct = Math.round((count / (items.length || 1)) * 100);
                    return (
                      <div key={era} className="p-2.5 rounded-xl border border-outline bg-surface flex items-center justify-between text-xs font-mono">
                        <span className="text-ink font-medium">{era}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-ink-secondary">{pct}%</span>
                          <span className="px-2.5 py-0.5 rounded bg-accent/20 text-accent-strong font-bold">
                            {count} Gedung
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Executive Action Banner */}
            <div className="p-5 rounded-2xl border border-accent/40 bg-gradient-to-r from-surface via-surface-raised to-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-accent/20 text-accent-strong">
                  <Building2 className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-base text-ink">
                    Kelola & Perbarui Data Secara Langsung di Panggung
                  </h4>
                  <p className="text-xs text-ink-secondary">
                    Pilih gedung mana saja dari teater spotlight untuk mengubah narasi atau mengunggah foto resolusi tinggi.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveTab("spotlight")}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-bold hover:brightness-110 shadow-lg shadow-accent/20 cursor-pointer transition-all"
              >
                Buka Teater Spotlight ➔
              </button>
            </div>
          </div>
        )}

        {/* VIEW 3: RADAR SEBARAN GPS MAP */}
        {activeTab === "map" && (
          <div className="h-full max-w-7xl mx-auto w-full flex flex-col justify-between gap-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-outline pb-3">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-status-provincial font-bold">
                  PETA SEBARAN NASIONAL
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-ink">
                  Pemetaan {items.length} Bangunan Cagar Budaya GPIB
                </h3>
              </div>
              <div className="text-xs font-mono text-ink-secondary">
                Klik marker pada peta untuk melihat detail & foto gereja
              </div>
            </div>

            <div className="flex-1 min-h-[500px] h-[calc(100vh-220px)] rounded-2xl border border-outline overflow-hidden shadow-2xl relative">
              <MapInteractive
                items={items}
                height="100%"
                zoomLevel={5}
                onSelectBuilding={(id) => {
                  const idx = items.findIndex((b) => b.id === id);
                  if (idx >= 0) {
                    setCurrentIndex(idx);
                    setActiveTab("spotlight");
                  }
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

