"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  X,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  MapPin,
  BarChart3,
  Sparkles,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { STATUS_LIST } from "@/lib/heritage-helpers";
import SpotlightTab from "@/components/admin/bigscreen/SpotlightTab";
import WarRoomTab from "@/components/admin/bigscreen/WarRoomTab";
import RadarMapTab from "@/components/admin/bigscreen/RadarMapTab";

interface BigScreenPresentationProps {
  items: CagarBudayaItem[];
  onClose: () => void;
  onEditItem: (item: CagarBudayaItem) => void;
}

type BigScreenTab = "spotlight" | "warroom" | "map";

/**
 * Full-screen executive showcase suite for admin curators:
 * Spotlight Theater, War Room Analytics, and Nationwide GPS Map.
 */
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

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
    setPhotoIndex(0);
  }, [items.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
    setPhotoIndex(0);
  }, [items.length]);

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

  return (
    <div className="fixed inset-0 z-50 warroom-bg text-ink flex flex-col overflow-hidden select-none animate-fade-in font-sans">
      {/* ================= TOP EXECUTIVE BAR ================= */}
      <header className="min-h-14 px-4 py-3 sm:px-6 sm:py-3.5 border-b border-outline bg-surface/95 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 sm:gap-4 z-20 flex-shrink-0">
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
            <div className="hidden sm:flex text-[10px] font-mono text-ink-secondary items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-status-city animate-pulse shrink-0" />
              <span className="hidden md:inline truncate">
                PRESIDIUM & DEWAN KURATOR ARSIP
              </span>
              <span className="hidden md:inline">•</span>
              <span className="text-accent-strong flex items-center gap-1 whitespace-nowrap">
                <Clock className="w-3 h-3 text-accent shrink-0" />
                {currentTime}
              </span>
            </div>
          </div>
        </div>

        {/* Center Presentation Mode Switcher */}
        <div className="order-3 w-full lg:order-none lg:w-auto grid grid-cols-3 lg:flex items-center gap-1 bg-surface border border-outline rounded-xl p-1.5 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab("spotlight")}
            className={`whitespace-nowrap px-2 sm:px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${
              activeTab === "spotlight"
                ? "bg-gradient-to-r from-accent to-accent text-accent-contrast shadow-md shadow-accent/30 font-bold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Spotlight</span>
            <span className="hidden sm:inline">Teater Spotlight</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("warroom")}
            className={`whitespace-nowrap px-2 sm:px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${
              activeTab === "warroom"
                ? "bg-gradient-to-r from-accent to-accent text-accent-contrast shadow-md shadow-accent/30 font-bold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Analitik</span>
            <span className="hidden sm:inline">War Room Analitik</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("map")}
            className={`whitespace-nowrap px-2 sm:px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer ${
              activeTab === "map"
                ? "bg-gradient-to-r from-accent to-accent text-accent-contrast shadow-md shadow-accent/30 font-bold"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Peta GPS</span>
            <span className="hidden sm:inline">Radar Sebaran GPS</span>
          </button>
        </div>

        {/* Right Tools & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {activeTab === "spotlight" && (
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? "Jeda Auto-Tur" : "Mulai Auto-Tur"}
              className={`p-2 sm:px-3 sm:py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                isPlaying
                  ? "bg-status-city/20 border-status-city/60 text-status-city-strong"
                  : "bg-surface-raised border-outline text-ink-secondary hover:border-accent"
              }`}
              title="Auto-play tur presentasi setiap 8 detik (P)"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-status-city" />
              ) : (
                <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-accent" />
              )}
              <span className="hidden sm:inline">
                {isPlaying ? "Tur Berjalan" : "Auto-Tur"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Keluar dari layar penuh" : "Layar penuh"}
            className="hidden sm:inline-flex p-2 rounded-lg bg-surface-raised hover:bg-surface-raised text-ink-secondary hover:text-accent-strong border border-outline transition-colors cursor-pointer"
            title="Layar Penuh (F)"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Mode Layar Lebar"
            className="p-2 rounded-lg bg-danger-surface hover:bg-danger-surface text-danger border border-danger/40 transition-colors cursor-pointer"
            title="Tutup Mode Layar Lebar (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ================= MAIN PRESENTATION CANVAS ================= */}
      <main className="flex-1 overflow-y-auto lg:overflow-hidden relative px-5 py-6 sm:p-7 lg:p-8 flex flex-col justify-between">
        {activeTab === "spotlight" && currentBuilding && (
          <SpotlightTab
            items={items}
            currentBuilding={currentBuilding}
            currentIndex={currentIndex}
            photoIndex={photoIndex}
            onSelectBuilding={(idx) => {
              setCurrentIndex(idx);
              setPhotoIndex(0);
            }}
            onSelectPhoto={setPhotoIndex}
            onPrev={handlePrev}
            onNext={handleNext}
            onEditItem={onEditItem}
          />
        )}

        {activeTab === "warroom" && (
          <WarRoomTab
            totalItems={items.length}
            analytics={analytics}
            onOpenSpotlight={() => setActiveTab("spotlight")}
          />
        )}

        {activeTab === "map" && (
          <RadarMapTab
            items={items}
            onSelectBuilding={(id) => {
              const idx = items.findIndex((b) => b.id === id);
              if (idx >= 0) {
                setCurrentIndex(idx);
                setActiveTab("spotlight");
              }
            }}
          />
        )}
      </main>
    </div>
  );
}
