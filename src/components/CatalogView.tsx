"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { 
  Search, 
  MapPin, 
  Calendar, 
  FileText, 
  ArrowUpDown,
  Compass,
  Clock,
  Award,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Eye,
  RotateCcw,
  ExternalLink
} from "lucide-react";
import { CagarBudayaItem, CagarBudayaStatus } from "@/lib/types";
import { getStatusBadgeClass, getStatusColor, padNumber } from "@/lib/utils";
import { typography } from "@/lib/design-tokens/typography";
import {
  ERA_DOSSIERS,
  extractCityLabel,
  extractFoundedYear,
  getEraInfo,
} from "@/lib/heritage-helpers";
import MapInteractive from "./MapInteractive";
import BuildingExhibitionModal from "./BuildingExhibitionModal";
import ArchImage from "./ArchImage";
import CustomSelect from "./ui/CustomSelect";

interface CatalogViewProps {
  items: CagarBudayaItem[];
  initialMonumenId?: string | null;
  onOpenDeckAt: (buildingNo: number) => void;
  onOpenStats?: () => void;
  onOpenMapAt: (buildingId: string) => void;
}

const STATUS_FILTERS: (CagarBudayaStatus | "Semua")[] = [
  "Semua",
  "Nasional",
  "Provinsi",
  "Kota",
  "Kabupaten",
];

export default function CatalogView({
  items,
  initialMonumenId = null,
  onOpenDeckAt,
  onOpenStats,
}: CatalogViewProps) {
  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState<CagarBudayaStatus | "Semua">("Semua");
  const [activeEra, setActiveEra] = useState<string>("all");
  const [activeRegion, setActiveRegion] = useState<string>("Semua");
  const [sortBy, setSortBy] = useState<"no" | "nama" | "tahun">("no");
  const [visibleLimit, setVisibleLimit] = useState<number>(12);

  // Spotlight hero carousel index
  const [heroIdx, setHeroIdx] = useState(0);

  // Selected building for Museum Exhibition Modal (supports SSR deep-link ?monumen=)
  const [exhibitionBuilding, setExhibitionBuilding] = useState<CagarBudayaItem | null>(
    () =>
      initialMonumenId
        ? items.find((b) => b.id === initialMonumenId) || null
        : null
  );

  // Map focused building
  const [focusedMapId, setFocusedMapId] = useState<string | null>(null);

  const openMonumentExhibition = useCallback((building: CagarBudayaItem | null) => {
    setExhibitionBuilding(building);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (building) {
      url.searchParams.set("monumen", building.id);
    } else {
      url.searchParams.delete("monumen");
    }
    window.history.replaceState({}, "", url.toString());
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const monumenParam = params.get("monumen");
      if (!monumenParam) {
        setExhibitionBuilding(null);
        return;
      }
      const found = items.find(
        (b) => b.id.toLowerCase() === monumenParam.toLowerCase()
      );
      setExhibitionBuilding(found || null);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [items]);

  // Featured iconic monuments for the Hero Spotlight
  const heroSpotlights = useMemo(() => {
    const featuredIds = ["b1", "b2", "b4", "b3", "b6", "b5"];
    const found = featuredIds
      .map((id) => items.find((b) => b.id === id))
      .filter(Boolean) as CagarBudayaItem[];
    return found.length > 0 ? found : items.slice(0, 5);
  }, [items]);

  const currentHeroItem = heroSpotlights[heroIdx] || items[0];
  const mappedCount = items.filter(
    (b) =>
      b.lat !== null &&
      b.lng !== null &&
      Number.isFinite(b.lat) &&
      Number.isFinite(b.lng)
  ).length;
  const statusLevelCount = new Set(items.map((b) => b.status)).size;

  // Status counts
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: items.length };
    items.forEach((b) => {
      counts[b.status] = (counts[b.status] || 0) + 1;
    });
    return counts;
  }, [items]);

  // Era counts & representative monuments for architectural chronology
  const eraCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: items.length,
      "17": 0,
      "18": 0,
      "19": 0,
      "20": 0,
      unknown: 0,
    };
    items.forEach((b) => {
      const era = getEraInfo(b.tahunDidirikan, b.didirikan, b.eraArsitektur);
      if (era) counts[era.id] = (counts[era.id] || 0) + 1;
      else counts.unknown += 1;
    });
    return counts;
  }, [items]);

  const activeEraDossier = useMemo(
    () => ERA_DOSSIERS.find((e) => e.id === activeEra) || ERA_DOSSIERS[0],
    [activeEra]
  );

  const eraRepresentativeItems = useMemo(() => {
    if (activeEra === "all") return items.slice(0, 6);
    if (activeEra === "unknown") {
      return items.filter(
        (b) => !getEraInfo(b.tahunDidirikan, b.didirikan, b.eraArsitektur)
      );
    }
    return items.filter(
      (b) =>
        getEraInfo(b.tahunDidirikan, b.didirikan, b.eraArsitektur)?.id ===
        activeEra
    );
  }, [items, activeEra]);

  // Normalized region / city list
  const availableRegions = useMemo(() => {
    const set = new Set<string>();
    items.forEach((b) => set.add(extractCityLabel(b)));
    return ["Semua", ...Array.from(set).sort((a, b) => a.localeCompare(b, "id"))];
  }, [items]);

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    const result = items.filter((b) => {
      const matchStatus = activeStatus === "Semua" || b.status === activeStatus;
      const matchRegion =
        activeRegion === "Semua" || extractCityLabel(b) === activeRegion;

      let matchEra = true;
      if (activeEra !== "all") {
        const era = getEraInfo(b.tahunDidirikan, b.didirikan, b.eraArsitektur);
        if (activeEra === "unknown") {
          matchEra = !era;
        } else {
          matchEra = era?.id === activeEra;
        }
      }

      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        b.nama.toLowerCase().includes(q) ||
        b.alamat.toLowerCase().includes(q) ||
        b.sk.toLowerCase().includes(q) ||
        b.didirikan.toLowerCase().includes(q) ||
        b.narasi.toLowerCase().includes(q) ||
        String(b.no).includes(q);

      return matchStatus && matchRegion && matchEra && matchSearch;
    });

    result.sort((a, b) => {
      if (sortBy === "no") return a.no - b.no;
      if (sortBy === "nama") return a.nama.localeCompare(b.nama, "id");
      if (sortBy === "tahun") {
        const yA = extractFoundedYear(a.didirikan, a.tahunDidirikan) || 9999;
        const yB = extractFoundedYear(b.didirikan, b.tahunDidirikan) || 9999;
        return yA - yB;
      }
      return 0;
    });

    return result;
  }, [items, activeStatus, activeRegion, activeEra, search, sortBy]);

  const hasActiveFilter =
    Boolean(search) ||
    activeStatus !== "Semua" ||
    activeEra !== "all" ||
    activeRegion !== "Semua";

  const resetAllFilters = () => {
    setSearch("");
    setActiveStatus("Semua");
    setActiveEra("all");
    setActiveRegion("Semua");
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen exhibition-bg text-ink relative overflow-hidden">
      {/* ==================== 1. MONUMENTAL HERO SECTION ==================== */}
      <section
        id="hero-beranda"
        className="relative pt-5 pb-6 sm:pt-8 sm:pb-10 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20"
      >
        {/* Cathedral Light Beam Effect */}
        <div className="pointer-events-none absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-b from-accent/15 via-accent/5 to-transparent blur-3xl cathedral-beam" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center relative z-10">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/40 bg-accent/10 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              <span className={`${typography.styles.eyebrow} text-accent-strong`}>
                Arsip Arsitektur &amp; Sejarah GPIB · Merawat Warisan, Menjadi Berkat
              </span>
            </div>

            <h1 className={typography.styles.heroTitle}>
              Warisan Gereja GPIB
              <span className="shimmer-gold italic font-normal block">
                dalam Cerita Nusantara
              </span>
            </h1>

            <div className="space-y-3 max-w-2xl">
              <p className={typography.styles.narrative}>
                Lebih dari tiga abad lamanya, gedung-gedung gereja bersejarah ini
                berdiri menjadi penanda zaman di jantung kota-kota tua Nusantara —
                dari dinding batu bata Barok abad ke-17 di tepian Batavia, kemegahan
                kubah tembaga abad ke-18, rotunda klasik serta menara Neo-Gotik abad
                ke-19, hingga langgam Art Deco tropis karya arsitek terkemuka abad
                ke-20.
              </p>

              <p className="border-l-2 border-accent/70 pl-3.5 text-xs sm:text-sm italic text-ink-secondary leading-relaxed">
                Sebanyak{" "}
                <strong className="not-italic text-accent-strong font-semibold">
                  {items.length} situs cagar budaya GPIB
                </strong>{" "}
                ini bukan sekadar monumen batu dan kayu — melainkan ruang hidup
                tempat iman, sejarah kota, dan warisan arsitektur bangsa terus
                dirawat serta menjadi berkat bagi generasi mendatang.
              </p>
            </div>

            {/* Secondary Ghost Call to Action */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection("katalog-kurasi")}
                className="ui-button ui-button-quiet border-outline/80 hover:border-accent/50 text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-accent" />
                <span>Jelajahi Daftar Situs</span>
              </button>
            </div>

            {/* Interactive Clickable Hero Metric Pills */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("katalog-kurasi")}
                className="group text-left rounded-xl border border-outline bg-surface/85 hover:border-accent hover:-translate-y-0.5 px-3 py-2.5 sm:p-3.5 transition-all cursor-pointer shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-accent"
                title="Lihat seluruh bangunan di Daftar Situs"
              >
                <div className="flex items-baseline justify-between gap-1">
                  <div className="text-lg sm:text-2xl font-serif font-bold text-accent-strong">
                    {items.length}
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wide text-ink-muted group-hover:text-ink-secondary transition-colors">
                  Bangunan
                </div>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection("peta-nusantara")}
                className="group text-left rounded-xl border border-outline bg-surface/85 hover:border-status-provincial hover:-translate-y-0.5 px-3 py-2.5 sm:p-3.5 transition-all cursor-pointer shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-accent"
                title="Buka Peta Sebaran Nusantara"
              >
                <div className="flex items-baseline justify-between gap-1">
                  <div className="text-lg sm:text-2xl font-serif font-bold text-status-provincial">
                    {mappedCount}
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-status-provincial group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wide text-ink-muted group-hover:text-ink-secondary transition-colors">
                  Titik peta
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenStats ? onOpenStats() : scrollToSection("katalog-kurasi")
                }
                className="group text-left rounded-xl border border-outline bg-surface/85 hover:border-status-city hover:-translate-y-0.5 px-3 py-2.5 sm:p-3.5 transition-all cursor-pointer shadow-sm hover:shadow-md focus-visible:outline-2 focus-visible:outline-accent"
                title="Lihat Rekapitulasi Kategori Status Penetapan"
              >
                <div className="flex items-baseline justify-between gap-1">
                  <div className="text-lg sm:text-2xl font-serif font-bold text-status-city">
                    {statusLevelCount}
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-ink-muted group-hover:text-status-city group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wide text-ink-muted group-hover:text-ink-secondary transition-colors">
                  Kategori status
                </div>
              </button>
            </div>
          </div>

          {/* Right Hero Interactive Arch Showcase — Clean Separation Between Arch & Text */}
          <div className="lg:col-span-5 flex flex-col items-center">
            {currentHeroItem && (
              <div className="lg:hidden w-full space-y-2.5">
                <button
                  type="button"
                  onClick={() => openMonumentExhibition(currentHeroItem)}
                  className="w-full flex items-center gap-3 rounded-2xl border border-outline bg-surface/95 p-3 text-left shadow-lg"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl arch-frame">
                    <ArchImage
                      src={currentHeroItem.fotos?.[0]?.src}
                      title={currentHeroItem.nama}
                      no={currentHeroItem.no}
                      status={currentHeroItem.status}
                      didirikan={currentHeroItem.didirikan}
                      priority
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-accent">
                      <span>Sorotan koleksi</span>
                      <span className="text-ink-muted">· #{padNumber(currentHeroItem.no)}</span>
                    </div>
                    <div className="truncate font-serif text-base font-bold text-ink">
                      {currentHeroItem.nama}
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-ink-secondary">
                      <span>{currentHeroItem.didirikan || "Bangunan bersejarah"}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-accent" />
                    </div>
                    <div className="mt-1 flex min-w-0 items-center gap-1 text-[10px] text-ink-muted">
                      <MapPin className="h-3 w-3 shrink-0 text-status-provincial" />
                      <span className="truncate">{currentHeroItem.alamat}</span>
                    </div>
                  </div>
                </button>

                {heroSpotlights.length > 1 && (
                  <div className="flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroIdx((prev) =>
                          prev === 0 ? heroSpotlights.length - 1 : prev - 1
                        )
                      }
                      aria-label="Sorotan sebelumnya"
                      className="p-1.5 rounded-lg border border-outline bg-surface text-ink-secondary hover:text-accent"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5">
                      {heroSpotlights.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Tampilkan sorotan ${item.nama}`}
                          aria-pressed={idx === heroIdx}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === heroIdx ? "w-6 bg-accent" : "w-1.5 bg-outline-strong"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setHeroIdx((prev) => (prev + 1) % heroSpotlights.length)
                      }
                      aria-label="Sorotan berikutnya"
                      className="p-1.5 rounded-lg border border-outline bg-surface text-ink-secondary hover:text-accent"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {currentHeroItem && (
              <div className="hidden lg:block w-full max-w-md space-y-3">
                {/* 1. Pure Arch Image Container (No text at top corners!) */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Buka eksibisi ${currentHeroItem.nama}`}
                  onClick={() => openMonumentExhibition(currentHeroItem)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openMonumentExhibition(currentHeroItem);
                    }
                  }}
                  className="w-full aspect-[4/4.2] arch-frame gold-glow-animated cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <ArchImage
                    src={currentHeroItem.fotos?.[0]?.src}
                    title={currentHeroItem.nama}
                    no={currentHeroItem.no}
                    status={currentHeroItem.status}
                    didirikan={currentHeroItem.didirikan}
                    priority
                  />

                  {/* Subtle bottom gradient only for plaque */}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-overlay/80 to-transparent pointer-events-none" />

                  {/* Classic Bottom-Centered Gold Plaque (Never clipped by arch!) */}
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-1 rounded-full bg-accent text-accent-contrast text-[10px] font-mono font-bold tracking-widest uppercase shadow-lg">
                    NO. {padNumber(currentHeroItem.no)} · {currentHeroItem.status}
                  </div>
                </div>

                {/* 2. Dedicated Info Card Below Arch (100% Unobstructed Text) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => openMonumentExhibition(currentHeroItem)}
                  aria-label={`Baca kisah ${currentHeroItem.nama}`}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openMonumentExhibition(currentHeroItem);
                    }
                  }}
                  className="group w-full p-5 rounded-2xl border border-outline bg-surface/95 hover:border-accent/60 transition-all cursor-pointer space-y-2.5 shadow-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-accent flex items-center gap-1.5 font-semibold">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{currentHeroItem.didirikan || "Abad Bersejarah"}</span>
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] border font-semibold ${getStatusBadgeClass(
                        currentHeroItem.status
                      )}`}
                    >
                      Status {currentHeroItem.status}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-ink-secondary">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-status-provincial" />
                    <span className="truncate">{currentHeroItem.alamat}</span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-ink group-hover:text-accent-strong">
                    {currentHeroItem.nama}
                  </h2>

                  <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed font-light">
                    {currentHeroItem.narasi}
                  </p>

                  <div className="pt-2 border-t border-outline flex items-center justify-between text-xs font-mono text-accent-strong">
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-accent" />
                      <span>Baca kisah &amp; lihat detail</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-accent" />
                  </div>
                </div>

                {/* Carousel Selector Dots with Prev/Next */}
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIdx((prev) =>
                        prev === 0 ? heroSpotlights.length - 1 : prev - 1
                      )
                    }
                    aria-label="Sorotan sebelumnya"
                    className="p-1.5 rounded-lg border border-outline bg-surface text-ink-secondary hover:text-accent hover:border-accent/50 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-2">
                    {heroSpotlights.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setHeroIdx(idx)}
                        aria-label={`Tampilkan sorotan ${item.nama}`}
                        aria-pressed={idx === heroIdx}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === heroIdx
                            ? "w-8 bg-accent"
                            : "w-2 bg-surface-hover hover:bg-outline-strong"
                        }`}
                        title={item.nama}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroIdx((prev) => (prev + 1) % heroSpotlights.length)
                    }
                    aria-label="Sorotan berikutnya"
                    className="p-1.5 rounded-lg border border-outline bg-surface text-ink-secondary hover:text-accent hover:border-accent/50 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== 2. KRONOLOGI LINTAS EMPAT ABAD ==================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4 sm:pt-12 border-t border-outline space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-accent flex items-center gap-1.5 mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Kronologi Sejarah Arsitektur</span>
            </div>
            <h2 className={typography.styles.sectionTitle}>
              Perjalanan Lintas Empat Abad
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary max-w-md font-light">
            Dari konstruksi batu bata Barok abad ke-17 hingga langgam Art Deco tropis — pilih periode untuk menyaring koleksi di bawah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ERA_DOSSIERS.map((era) => {
            const isSelected = activeEra === era.id;
            const eraCount = eraCounts[era.id] || 0;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => setActiveEra(era.id)}
                aria-pressed={isSelected}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? "bg-gradient-to-br from-surface-raised to-surface border-accent shadow-lg shadow-accent/15 -translate-y-0.5"
                    : "bg-surface border-outline hover:border-outline-strong"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-accent mb-1">
                    <span>{era.sub}</span>
                    <span className="px-1.5 py-0.5 rounded bg-accent/15 text-accent-strong font-bold">
                      {eraCount}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-ink mb-1.5">
                    {era.label}
                  </h3>
                  <p className="text-[11px] text-ink-muted leading-relaxed line-clamp-3">
                    {era.desc}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-outline flex items-center justify-between text-[11px] font-mono text-accent-strong">
                  <span>{isSelected ? "● Sedang dibaca" : "Baca periodisasi"}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-accent" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed Periodization & Architectural Uniqueness Dossier */}
        <article className="rounded-3xl border border-accent/35 bg-surface/95 p-5 sm:p-7 shadow-xl space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-outline pb-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-accent">
                <span>{activeEraDossier.periodTag}</span>
                <span className="text-ink-muted">·</span>
                <span>{eraCounts[activeEraDossier.id] || 0} Monumen Tercatat</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold text-ink">
                {activeEraDossier.label} — {activeEraDossier.sub}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection("katalog-kurasi")}
              className="self-start md:self-auto px-4 py-2 rounded-xl bg-accent text-accent-contrast text-xs font-bold hover:brightness-110 transition-all cursor-pointer shrink-0 flex items-center gap-1.5"
            >
              <span>Lihat {eraCounts[activeEraDossier.id] || 0} Bangunan di Katalog</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {eraCounts.unknown > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-outline bg-surface-raised/70 px-4 py-2.5 text-[11px] text-ink-secondary">
              <span>
                Catatan Arsip: <strong className="text-ink">{items.length - eraCounts.unknown}</strong> situs telah terpetakan ke dalam 4 periode abad, sedangkan{" "}
                <strong className="text-accent-strong">{eraCounts.unknown} situs</strong> belum memiliki catatan tahun/era arsitektur.
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveEra("unknown");
                  scrollToSection("katalog-kurasi");
                }}
                className="px-2.5 py-1 rounded-lg border border-outline bg-surface hover:border-accent text-accent-strong font-mono text-[10px] cursor-pointer transition-colors"
              >
                Tampilkan {eraCounts.unknown} Situs Belum Bertarikh →
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Historical Context & Unique Highlights */}
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent font-semibold">
                  Konteks Sejarah & Periodisasi
                </div>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-light">
                  {activeEraDossier.historicalContext}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-accent/25 bg-accent/5 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-accent-strong font-bold">
                  ✦ Keunikan & Catatan Penting
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {activeEraDossier.uniqueNotes}
                </p>
              </div>
            </div>

            {/* Architectural Traits & Interactive Building Chips */}
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-accent font-semibold">
                  Ciri Khas & Struktur Arsitektur
                </div>
                <ul className="space-y-2">
                  {activeEraDossier.architecturalTraits.map((trait, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-secondary leading-relaxed font-light"
                    >
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                      <span>{trait}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {eraRepresentativeItems.length > 0 && (
                <div className="pt-2 border-t border-outline space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                    {activeEra === "all"
                      ? "Contoh Monumen Lintas Abad (Klik untuk buka detail):"
                      : `Bangunan Periode ${activeEraDossier.sub} (Klik untuk buka detail):`}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {eraRepresentativeItems.slice(0, 8).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => openMonumentExhibition(b)}
                        className="px-2.5 py-1 rounded-lg border border-outline bg-surface-raised hover:border-accent hover:text-accent-strong text-[11px] text-ink transition-colors cursor-pointer"
                      >
                        <span className="font-mono text-accent mr-1">#{padNumber(b.no)}</span>
                        <span>{b.nama}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </article>
      </section>

      {/* ==================== 4. CURATED ARCH GALLERY ==================== */}
      <section
        id="katalog-kurasi"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10 sm:pt-8 space-y-5 sm:space-y-7 scroll-mt-20"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="mb-1 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-accent">
              Galeri &amp; Direktori Warisan
            </div>
            <h2 className={typography.styles.sectionTitle}>
              Daftar Situs Cagar Budaya
            </h2>
          </div>
          <div className="shrink-0 rounded-full border border-outline bg-surface px-3 py-1.5 text-[10px] sm:text-xs font-mono text-ink-secondary">
            <span className="font-bold text-accent-strong">{filteredItems.length}</span>
            {" "}hasil
          </div>
        </div>

        {/* Search and filters appear before secondary editorial content */}
        <div className="rounded-2xl border border-outline bg-surface p-3 sm:p-4 shadow-xl space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              aria-label="Cari berdasarkan nama, lokasi, tahun, atau nomor SK"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, lokasi, tahun, atau SK..."
              className="ui-field w-full rounded-xl pl-10 pr-10 py-3 text-sm focus:border-accent"
            />
            {search && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-secondary hover:text-ink"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-2.5">
            {/* Status filters scroll horizontally on narrow screens */}
            <div className="flex w-full md:min-w-0 md:flex-1 items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs">
              {STATUS_FILTERS.map((st) => {
                const isAct = activeStatus === st;
                return (
                  <button
                    key={st}
                    onClick={() => setActiveStatus(st)}
                    className={`px-3.5 py-2 rounded-xl border whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      isAct
                        ? "bg-accent border-accent text-accent-contrast font-bold shadow-md shadow-accent/20"
                        : "bg-surface border-outline text-ink-secondary hover:border-outline-strong"
                    }`}
                  >
                    {st !== "Semua" && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: isAct ? "var(--palette-canvas)" : getStatusColor(st),
                        }}
                      />
                    )}
                    <span>{st}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        isAct ? "bg-overlay/20 text-accent-contrast" : "bg-surface-raised text-ink-secondary"
                      }`}
                    >
                      {statusCounts[st] || 0}
                    </span>
                  </button>
                );
              })}

              {activeEra !== "all" && (
                <button
                  onClick={() => setActiveEra("all")}
                  className="px-3 py-2 rounded-xl bg-accent/20 border border-accent text-accent-strong text-xs font-mono whitespace-nowrap cursor-pointer"
                >
                  {activeEra === "unknown"
                    ? "Belum Bertarikh ✕"
                    : `Abad ke-${activeEra} ✕`}
                </button>
              )}

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-3 py-2 rounded-xl border border-outline bg-surface-raised hover:border-accent text-ink-secondary hover:text-accent-strong text-xs font-mono whitespace-nowrap flex items-center gap-1 cursor-pointer"
                  title="Atur ulang seluruh filter"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 md:flex shrink-0 items-center gap-2">
              <CustomSelect
                ariaLabel="Saring berdasarkan wilayah atau kota"
                value={activeRegion}
                onChange={setActiveRegion}
                icon={
                  <MapPin className="w-3.5 h-3.5 text-status-provincial shrink-0" />
                }
                buttonClassName="font-medium md:max-w-[160px]"
                options={availableRegions.map((region) => ({
                  value: region,
                  label: region === "Semua" ? "Semua Kota" : region,
                }))}
              />

              <CustomSelect
                ariaLabel="Urutkan koleksi"
                value={sortBy}
                onChange={(val) =>
                  setSortBy(val as "no" | "nama" | "tahun")
                }
                icon={<ArrowUpDown className="w-3.5 h-3.5 text-accent shrink-0" />}
                buttonClassName="font-medium md:max-w-[125px]"
                menuAlign="right"
                options={[
                  { value: "no", label: "Nomor" },
                  { value: "tahun", label: "Tahun" },
                  { value: "nama", label: "Nama" },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="p-16 text-center border border-outline rounded-3xl bg-surface space-y-4">
            <p className="text-lg font-serif text-ink-secondary">
              Tidak ditemukan bangunan cagar budaya yang sesuai dengan filter Anda.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-5 py-2.5 rounded-xl bg-accent text-accent-contrast text-xs font-bold cursor-pointer"
            >
              Tampilkan Kembali Seluruh {items.length} Monumen
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredItems.slice(0, visibleLimit).map((b) => {
                const photoSrc = b.fotos && b.fotos.length > 0 ? b.fotos[0].src : null;

              return (
                <div
                  key={b.id}
                  onClick={() => openMonumentExhibition(b)}
                  className="group ui-card ui-card-raised hover:border-accent/80 rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_var(--palette-accent-glow)] cursor-pointer"
                >
                  <div>
                    {/* 1. Card Top Bar — Outside the Arch Frame so Badges are NEVER Clipped! */}
                    <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-surface-raised border border-accent/40 text-xs font-mono text-accent-strong font-bold">
                          #{padNumber(b.no)}
                        </span>
                        <span className="text-[11px] font-mono text-accent flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{b.didirikan || "Bersejarah"}</span>
                        </span>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border font-semibold ${getStatusBadgeClass(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </div>

                    {/* 2. Cathedral Arch Image Container — Pure Photo Inside */}
                    <div className="px-4 pt-1">
                      <div className="relative w-full aspect-[16/11] arch-card-top bg-canvas border border-outline group-hover:border-accent/60 overflow-hidden">
                        <ArchImage
                          src={photoSrc}
                          title={b.nama}
                          no={b.no}
                          status={b.status}
                          didirikan={b.didirikan}
                        />
                      </div>
                    </div>

                    {/* 3. Card Body Text — Clean & Unobstructed */}
                    <div className="p-5 pt-4 space-y-2.5">
                      <h3 className={`${typography.styles.cardTitle} group-hover:text-accent-strong transition-colors line-clamp-1`}>
                        {b.nama}
                      </h3>

                      <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed font-light">
                        {b.narasi ||
                          `Bangunan cagar budaya berstatus ${b.status} yang berlokasi di ${b.alamat}.`}
                      </p>

                      <div className="pt-2 space-y-1.5 text-[11px] text-ink-muted border-t border-outline">
                        <div className="flex items-center gap-1.5 truncate">
                          <FileText className="w-3.5 h-3.5 text-status-city flex-shrink-0" />
                          <span className="truncate">{b.sk || "SK Terdaftar"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-status-provincial flex-shrink-0" />
                          <span className="truncate">{b.alamat || "Indonesia"}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="px-5 pb-4 pt-2.5 flex items-center justify-between gap-2 border-t border-outline">
                    <span className="text-xs font-mono text-accent group-hover:text-accent-strong flex items-center gap-1.5 font-semibold">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Buka Eksibisi Detail</span>
                    </span>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => onOpenDeckAt(b.no)}
                        className="px-2.5 py-1 rounded-lg bg-surface-raised hover:bg-accent text-ink-secondary hover:text-accent-contrast border border-outline text-[10px] font-mono transition-colors cursor-pointer"
                        title="Tampilkan dalam Mode Slide Presentasi"
                      >
                        Slide
                      </button>
                      {b.lat && b.lng && (
                        <button
                          onClick={() => {
                            setFocusedMapId(b.id);
                            scrollToSection("peta-nusantara");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-surface-raised hover:bg-status-provincial text-ink-secondary hover:text-accent-contrast border border-outline text-[10px] font-mono transition-colors cursor-pointer"
                          title="Sorot Titik di Peta Nusantara"
                        >
                          Peta
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
              })}
            </div>

            {filteredItems.length > visibleLimit && (
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + 12)}
                  className="px-5 py-2.5 rounded-xl bg-accent text-accent-contrast text-xs font-bold hover:brightness-110 shadow-md shadow-accent/20 transition-all cursor-pointer"
                >
                  Tampilkan 12 Lainnya ({filteredItems.length - visibleLimit} tersisa)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleLimit(filteredItems.length)}
                  className="px-4 py-2.5 rounded-xl border border-outline bg-surface hover:border-accent text-ink-secondary hover:text-accent-strong text-xs font-mono transition-colors cursor-pointer"
                >
                  Tampilkan Semua ({filteredItems.length})
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ==================== 5. INTERACTIVE NUSANTARA MAP SECTION ==================== */}
      <section
        id="peta-nusantara"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-5 sm:space-y-6 scroll-mt-20"
      >
        <div className="p-4 sm:p-8 rounded-3xl border border-outline bg-surface/90 shadow-2xl space-y-5 sm:space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 border-b border-outline pb-4 sm:pb-5">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-status-provincial flex items-center gap-1.5 mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Kartografi Interaktif Nusantara</span>
              </div>
              <h2 className={typography.styles.sectionTitle}>
                Jelajahi peta sebaran
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-ink-secondary">
                {mappedCount} titik terpetakan dari {items.length} koleksi.
              </p>
            </div>

            {/* Status Legend Pills */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              {(["Nasional", "Provinsi", "Kota", "Kabupaten"] as CagarBudayaStatus[]).map(
                (st) => (
                  <span
                    key={st}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-outline"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: getStatusColor(st) }}
                    />
                    <span className="text-ink-secondary">{st}</span>
                  </span>
                )
              )}
            </div>
          </div>

          <MapInteractive
            items={items}
            focusedBuildingId={focusedMapId}
            height="clamp(360px, 62dvh, 540px)"
            onSelectBuilding={(id) => {
              const found = items.find((b) => b.id === id);
              if (found) openMonumentExhibition(found);
            }}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] sm:text-xs font-mono text-ink-muted">
            <span>
              ✦ PILIH PIN UNTUK MEMBUKA DETAIL BANGUNAN
            </span>
            <span>
              TITIK TERPETAKAN: {mappedCount}/{items.length}
            </span>
          </div>
        </div>
      </section>

      {/* ==================== 6. LUXURY EDITORIAL FOOTER ==================== */}
      <footer className="border-t border-outline bg-surface/50 pt-12 pb-24 md:pb-10 px-4 sm:px-6 lg:px-8 mt-10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
            {/* Column 1: Brand & Official GPIB Portal */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-accent/15 border border-accent/40 flex items-center justify-center text-accent-strong shrink-0">
                  <Award className="w-4 h-4 text-accent" />
                </div>
                <span className="font-serif font-bold text-base tracking-wider text-ink">
                  CAGAR BUDAYA · GPIB
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed max-w-md">
                Pelestarian dan inventarisasi resmi gedung gereja bersejarah Gereja
                Protestan di Indonesia bagian Barat (GPIB) sebagai warisan iman,
                sejarah kota, dan arsitektur bangsa.
              </p>
              <div>
                <a
                  href="https://gpib.or.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-accent/40 bg-accent/10 hover:bg-accent/20 text-xs font-semibold text-accent-strong transition-colors"
                >
                  <span>Situs Resmi GPIB (gpib.or.id)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Column 2: Explore Archive */}
            <div className="md:col-span-3 space-y-3">
              <h3 className="text-[11px] font-mono uppercase tracking-widest text-accent font-semibold">
                Jelajah Arsip
              </h3>
              <ul className="space-y-2.5 text-xs text-ink-secondary">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("katalog-kurasi")}
                    className="hover:text-accent-strong transition-colors cursor-pointer"
                  >
                    Daftar Situs Cagar Budaya
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("peta-nusantara")}
                    className="hover:text-accent-strong transition-colors cursor-pointer"
                  >
                    Peta Sebaran Nusantara
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenDeckAt(1)}
                    className="hover:text-accent-strong transition-colors cursor-pointer"
                  >
                    Tur Sejarah (Mode Presentasi)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="hover:text-accent-strong transition-colors cursor-pointer"
                  >
                    ↑ Kembali ke Atas
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Governance & Policies */}
            <div className="md:col-span-4 space-y-3">
              <h3 className="text-[11px] font-mono uppercase tracking-widest text-accent font-semibold">
                Informasi &amp; Kebijakan
              </h3>
              <ul className="space-y-2.5 text-xs text-ink-secondary">
                <li>
                  <Link
                    href="/kebijakan-privasi"
                    className="hover:text-accent-strong transition-colors"
                  >
                    Kebijakan Privasi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ketentuan-arsip"
                    className="hover:text-accent-strong transition-colors"
                  >
                    Ketentuan &amp; Hak Cipta Arsip
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sumber-data"
                    className="hover:text-accent-strong transition-colors"
                  >
                    Sumber Data &amp; Standar SK
                  </Link>
                </li>
                <li>
                  <a
                    href="https://gpib.or.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-accent-strong transition-colors"
                  >
                    <span>Portal Majelis Sinode GPIB</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="pt-6 border-t border-outline flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-mono text-ink-muted">
            <span>
              © {new Date().getFullYear()} Cagar Budaya GPIB · Gereja Protestan di Indonesia bagian Barat
            </span>
            <a
              href="https://gpib.or.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent-strong transition-colors"
            >
              gpib.or.id
            </a>
          </div>
        </div>
      </footer>

      {/* ==================== MUSEUM EXHIBITION MODAL ==================== */}
      <BuildingExhibitionModal
        building={exhibitionBuilding}
        allBuildings={items}
        onClose={() => openMonumentExhibition(null)}
        onSelectBuilding={(b) => openMonumentExhibition(b)}
        onFocusOnMap={(id) => {
          setFocusedMapId(id);
          scrollToSection("peta-nusantara");
        }}
      />
    </div>
  );
}
