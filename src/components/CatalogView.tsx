"use client";

import { useState, useMemo } from "react";
import { 
  Search, 
  MapPin, 
  Calendar, 
  FileText, 
  Layers,
  ArrowUpDown,
  Compass,
  Clock,
  Award,
  ChevronRight,
  BookOpen,
  Eye
} from "lucide-react";
import { CagarBudayaItem, CagarBudayaStatus } from "@/lib/types";
import { getStatusBadgeClass, getStatusColor, padNumber } from "@/lib/utils";
import MapInteractive from "./MapInteractive";
import BuildingExhibitionModal from "./BuildingExhibitionModal";
import ArchImage from "./ArchImage";

interface CatalogViewProps {
  items: CagarBudayaItem[];
  onOpenDeckAt: (buildingNo: number) => void;
  onOpenMapAt: (buildingId: string) => void;
}

const STATUS_FILTERS: (CagarBudayaStatus | "Semua")[] = [
  "Semua",
  "Nasional",
  "Provinsi",
  "Kota",
  "Kabupaten",
];

const ERA_TABS = [
  {
    id: "all",
    label: "Seluruh Abad (1695–1950)",
    sub: "Monumen Bersejarah",
    desc: "Lintasan lengkap lebih dari tiga abad warisan arsitektur gereja di Indonesia.",
  },
  {
    id: "17",
    label: "Abad XVII (< 1700)",
    sub: "Era Barok & Portugis",
    desc: "Periode paling awal kekristenan di Nusantara dengan konstruksi batu bata tebal dan mimbar ukir Barok.",
  },
  {
    id: "18",
    label: "Abad XVIII (1700–1799)",
    sub: "Era Kubah Oktagonal",
    desc: "Ditandai dengan lahirnya mahakarya kubah tembaga Gereja Blenduk Semarang dan Gereja Tugu.",
  },
  {
    id: "19",
    label: "Abad XIX (1800–1899)",
    sub: "Era Klasikisme & Neo-Gotik",
    desc: "Zaman keemasan arsitektur rotunda Dorika (Willemskerk Jakarta) hingga gereja besi (Gereja Merah Probolinggo).",
  },
  {
    id: "20",
    label: "Abad XX (1900+)",
    sub: "Era Art Deco & Tropis",
    desc: "Perpaduan langgam Eropa modern dan adaptasi iklim tropis Nusantara karya arsitek ternama.",
  },
];

export default function CatalogView({
  items,
  onOpenDeckAt,
}: CatalogViewProps) {
  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState<CagarBudayaStatus | "Semua">("Semua");
  const [activeEra, setActiveEra] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"no" | "nama" | "tahun">("no");

  // Spotlight hero carousel index
  const [heroIdx, setHeroIdx] = useState(0);

  // Selected building for Museum Exhibition Modal
  const [exhibitionBuilding, setExhibitionBuilding] = useState<CagarBudayaItem | null>(null);

  // Map focused building
  const [focusedMapId, setFocusedMapId] = useState<string | null>(null);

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

  // Filtered & Sorted items
  const filteredItems = useMemo(() => {
    const result = items.filter((b) => {
      const matchStatus = activeStatus === "Semua" || b.status === activeStatus;

      let matchEra = true;
      if (activeEra !== "all") {
        const y = b.tahunDidirikan;
        if (!y) matchEra = false;
        else if (activeEra === "17") matchEra = y < 1700;
        else if (activeEra === "18") matchEra = y >= 1700 && y < 1800;
        else if (activeEra === "19") matchEra = y >= 1800 && y < 1900;
        else if (activeEra === "20") matchEra = y >= 1900;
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

      return matchStatus && matchEra && matchSearch;
    });

    result.sort((a, b) => {
      if (sortBy === "no") return a.no - b.no;
      if (sortBy === "nama") return a.nama.localeCompare(b.nama, "id");
      if (sortBy === "tahun") {
        return (a.tahunDidirikan || 9999) - (b.tahunDidirikan || 9999);
      }
      return 0;
    });

    return result;
  }, [items, activeStatus, activeEra, search, sortBy]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen exhibition-bg text-[#f5f2eb] relative overflow-hidden">
      {/* ==================== 1. MONUMENTAL HERO SECTION ==================== */}
      <section className="relative pt-5 pb-6 sm:pt-8 sm:pb-10 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Cathedral Light Beam Effect */}
        <div className="pointer-events-none absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-b from-[#d4af37]/15 via-[#d4af37]/5 to-transparent blur-3xl cathedral-beam" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-center relative z-10">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
              <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider sm:tracking-widest text-[#f3e5ab] font-semibold">
                Arsip Warisan Gereja GPIB
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[58px] font-serif font-bold tracking-tight leading-[1.1] text-[#f5f2eb]">
              Menelusuri Jejak Sejarah{" "}
              <span className="shimmer-gold italic font-normal block sm:inline">
                Gereja GPIB
              </span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#c2b8a8] leading-relaxed font-light max-w-2xl">
              Jelajahi{" "}
              <strong className="text-[#f3e5ab] font-medium">
                {items.length} bangunan bersejarah
              </strong>{" "}
              beserta kisah, status pelestarian, dan lokasinya di Indonesia.
            </p>

            {/* Primary Call to Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => scrollToSection("katalog-kurasi")}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#e8c86b] to-[#c59b27] text-[#0b0a08] font-bold text-xs sm:text-sm shadow-lg shadow-[#d4af37]/20 hover:brightness-110 flex items-center gap-2 transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Jelajahi katalog</span>
              </button>

              <button
                onClick={() => scrollToSection("peta-nusantara")}
                className="px-4 py-2.5 rounded-xl border border-[#2b261e] bg-[#12110e]/80 hover:border-[#5a94d6] text-[#c2b8a8] hover:text-white text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#5a94d6]" />
                <span>Peta sebaran</span>
              </button>

              <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-[#8c8273]">
                <Layers className="h-3.5 w-3.5 text-[#d4af37]" />
                Mode slide tersedia
              </span>
            </div>

            {/* Compact collection summary */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-xl border border-[#2c271e] bg-[#13110e]/80 px-3 py-2 sm:p-3.5">
                <div className="text-lg sm:text-2xl font-serif font-bold text-[#f3e5ab]">
                  {items.length}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wide text-[#8c8273]">
                  Bangunan
                </div>
              </div>

              <div className="rounded-xl border border-[#2c271e] bg-[#13110e]/80 px-3 py-2 sm:p-3.5">
                <div className="text-lg sm:text-2xl font-serif font-bold text-[#5a94d6]">
                  {mappedCount}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wide text-[#8c8273]">
                  Titik peta
                </div>
              </div>

              <div className="rounded-xl border border-[#2c271e] bg-[#13110e]/80 px-3 py-2 sm:p-3.5">
                <div className="text-lg sm:text-2xl font-serif font-bold text-[#52b788]">
                  {statusLevelCount}
                </div>
                <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wide text-[#8c8273]">
                  Kategori status
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Interactive Arch Showcase — Clean Separation Between Arch & Text */}
          <div className="lg:col-span-5 flex flex-col items-center">
            {currentHeroItem && (
              <button
                type="button"
                onClick={() => setExhibitionBuilding(currentHeroItem)}
                className="lg:hidden w-full flex items-center gap-3 rounded-2xl border border-[#2e2920] bg-[#13110e]/95 p-3 text-left shadow-lg"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl arch-frame">
                  <ArchImage
                    src={currentHeroItem.fotos?.[0]?.src}
                    title={currentHeroItem.nama}
                    no={currentHeroItem.no}
                    status={currentHeroItem.status}
                    didirikan={currentHeroItem.didirikan}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#d4af37]">
                    <span>Sorotan koleksi</span>
                    <span className="text-[#8c8273]">· #{padNumber(currentHeroItem.no)}</span>
                  </div>
                  <div className="truncate font-serif text-base font-bold text-[#f5f2eb]">
                    {currentHeroItem.nama}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-[#b8ae9e]">
                    <span>{currentHeroItem.didirikan || "Bangunan bersejarah"}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#d4af37]" />
                  </div>
                </div>
              </button>
            )}

            {currentHeroItem && (
              <div className="hidden lg:block w-full max-w-md space-y-3">
                {/* 1. Pure Arch Image Container (No text at top corners!) */}
                <div
                  onClick={() => setExhibitionBuilding(currentHeroItem)}
                  className="w-full aspect-[4/4.2] arch-frame gold-glow-animated cursor-pointer group"
                >
                  <ArchImage
                    src={currentHeroItem.fotos?.[0]?.src}
                    title={currentHeroItem.nama}
                    no={currentHeroItem.no}
                    status={currentHeroItem.status}
                    didirikan={currentHeroItem.didirikan}
                  />

                  {/* Subtle bottom gradient only for plaque */}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

                  {/* Classic Bottom-Centered Gold Plaque (Never clipped by arch!) */}
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-4 py-1 rounded-full bg-[#d4af37] text-[#0b0a08] text-[10px] font-mono font-bold tracking-widest uppercase shadow-lg">
                    NO. {padNumber(currentHeroItem.no)} · {currentHeroItem.status}
                  </div>
                </div>

                {/* 2. Dedicated Info Card Below Arch (100% Unobstructed Text) */}
                <div
                  onClick={() => setExhibitionBuilding(currentHeroItem)}
                  className="p-5 rounded-2xl border border-[#2e2920] bg-[#13110e]/95 hover:border-[#d4af37]/60 transition-all cursor-pointer space-y-2.5 shadow-xl"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#d4af37] flex items-center gap-1.5 font-semibold">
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

                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#f5f2eb] group-hover:text-[#f3e5ab]">
                    {currentHeroItem.nama}
                  </h2>

                  <p className="text-xs text-[#b8ae9e] line-clamp-2 leading-relaxed font-light">
                    {currentHeroItem.narasi}
                  </p>

                  <div className="pt-2 border-t border-[#242019] flex items-center justify-between text-xs font-mono text-[#f3e5ab]">
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>Klik untuk Membuka Eksibisi</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#d4af37]" />
                  </div>
                </div>

                {/* Carousel Selector Dots */}
                <div className="flex items-center justify-center gap-2 pt-1">
                  {heroSpotlights.map((item, idx) => (
                    <button
                      key={item.id}
                      onClick={() => setHeroIdx(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === heroIdx
                          ? "w-8 bg-[#d4af37]"
                          : "w-2 bg-[#332d22] hover:bg-[#6e624c]"
                      }`}
                      title={item.nama}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== 2. CURATED ARCH GALLERY ==================== */}
      <section
        id="katalog-kurasi"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10 sm:pt-8 space-y-5 sm:space-y-7 scroll-mt-20"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="mb-1 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-[#d4af37]">
              Katalog warisan
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f5f2eb]">
              Jelajahi koleksi
            </h2>
          </div>
          <div className="shrink-0 rounded-full border border-[#302b22] bg-[#12110e] px-3 py-1.5 text-[10px] sm:text-xs font-mono text-[#a89f91]">
            <span className="font-bold text-[#f3e5ab]">{filteredItems.length}</span>
            {" "}hasil
          </div>
        </div>

        {/* Search and filters appear before secondary editorial content */}
        <div className="rounded-2xl border border-[#302b22] bg-[#12110e] p-3 sm:p-4 shadow-xl space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8c8273]" />
            <input
              type="text"
              aria-label="Cari berdasarkan nama, lokasi, tahun, atau nomor SK"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, lokasi, tahun, atau SK..."
              className="w-full bg-[#181612] border border-[#2c271f] rounded-xl pl-10 pr-10 py-3 text-sm text-[#f5f2eb] placeholder-[#706759] focus:outline-none focus:border-[#d4af37]"
            />
            {search && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#a89f91] hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Status filters scroll horizontally on narrow screens */}
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {STATUS_FILTERS.map((st) => {
                const isAct = activeStatus === st;
                return (
                  <button
                    key={st}
                    onClick={() => setActiveStatus(st)}
                    className={`px-3.5 py-2 rounded-xl border whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                      isAct
                        ? "bg-[#d4af37] border-[#d4af37] text-[#0b0a08] font-bold shadow-md shadow-[#d4af37]/20"
                        : "bg-[#181612] border-[#28241d] text-[#d1c7b7] hover:border-[#453e31]"
                    }`}
                  >
                    {st !== "Semua" && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: isAct ? "#0b0a08" : getStatusColor(st),
                        }}
                      />
                    )}
                    <span>{st}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                        isAct ? "bg-black/20 text-[#0b0a08]" : "bg-[#221f19] text-[#a89f91]"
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
                  className="px-3 py-2 rounded-xl bg-[#d4af37]/20 border border-[#d4af37] text-[#f3e5ab] text-xs font-mono whitespace-nowrap cursor-pointer"
                >
                  Abad ke-{activeEra} ✕
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5 bg-[#181612] border border-[#2c271f] rounded-xl px-2.5 py-2.5 text-xs text-[#d1c7b7]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#d4af37]" />
              <select
                aria-label="Urutkan koleksi"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "no" | "nama" | "tahun")}
                className="max-w-[108px] bg-transparent text-[#f5f2eb] focus:outline-none cursor-pointer font-medium"
              >
                <option value="no" className="bg-[#181714]">Nomor</option>
                <option value="tahun" className="bg-[#181714]">Tahun</option>
                <option value="nama" className="bg-[#181714]">Nama</option>
              </select>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="p-16 text-center border border-[#2c2822] rounded-3xl bg-[#12110e] space-y-4">
            <p className="text-lg font-serif text-[#d1c7b7]">
              Tidak ditemukan bangunan cagar budaya yang sesuai dengan filter Anda.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setActiveStatus("Semua");
                setActiveEra("all");
              }}
              className="px-5 py-2.5 rounded-xl bg-[#d4af37] text-[#0b0a08] text-xs font-bold cursor-pointer"
            >
              Tampilkan Kembali Seluruh {items.length} Monumen
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredItems.map((b) => {
              const photoSrc = b.fotos && b.fotos.length > 0 ? b.fotos[0].src : null;

              return (
                <div
                  key={b.id}
                  onClick={() => setExhibitionBuilding(b)}
                  className="group bg-[#12110e] border border-[#28241d] hover:border-[#d4af37]/80 rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(212,175,55,0.12)] cursor-pointer"
                >
                  <div>
                    {/* 1. Card Top Bar — Outside the Arch Frame so Badges are NEVER Clipped! */}
                    <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-[#1d1a14] border border-[#d4af37]/40 text-xs font-mono text-[#f3e5ab] font-bold">
                          #{padNumber(b.no)}
                        </span>
                        <span className="text-[11px] font-mono text-[#d4af37] flex items-center gap-1">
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
                      <div className="relative w-full aspect-[16/11] arch-card-top bg-[#0b0a08] border border-[#2e2920] group-hover:border-[#d4af37]/60 overflow-hidden">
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
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#f5f2eb] group-hover:text-[#f3e5ab] transition-colors line-clamp-1">
                        {b.nama}
                      </h3>

                      <p className="text-xs text-[#b0a695] line-clamp-2 leading-relaxed font-light">
                        {b.narasi ||
                          `Bangunan cagar budaya berstatus ${b.status} yang berlokasi di ${b.alamat}.`}
                      </p>

                      <div className="pt-2 space-y-1.5 text-[11px] text-[#8c8273] border-t border-[#1e1b16]">
                        <div className="flex items-center gap-1.5 truncate">
                          <FileText className="w-3.5 h-3.5 text-[#52b788] flex-shrink-0" />
                          <span className="truncate">{b.sk || "SK Terdaftar"}</span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#5a94d6] flex-shrink-0" />
                          <span className="truncate">{b.alamat || "Indonesia"}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="px-5 pb-4 pt-2.5 flex items-center justify-between gap-2 border-t border-[#1c1914]">
                    <span className="text-xs font-mono text-[#d4af37] group-hover:text-[#f3e5ab] flex items-center gap-1.5 font-semibold">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Buka Eksibisi Detail</span>
                    </span>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => onOpenDeckAt(b.no)}
                        className="px-2.5 py-1 rounded-lg bg-[#1d1a14] hover:bg-[#d4af37] text-[#d1c7b7] hover:text-[#0b0a08] border border-[#2e2920] text-[10px] font-mono transition-colors cursor-pointer"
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
                          className="px-2.5 py-1 rounded-lg bg-[#1d1a14] hover:bg-[#5a94d6] text-[#d1c7b7] hover:text-[#0b0a08] border border-[#2e2920] text-[10px] font-mono transition-colors cursor-pointer"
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
        )}
      </section>

      {/* ==================== 3. SECONDARY EDITORIAL CONTENT ==================== */}
      <div className="w-full border-y border-[#26221b] bg-[#100e0b]/95 py-3 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-xs font-mono text-[#a89f91]">
          {[...items.slice(0, 12), ...items.slice(0, 12)].map((b, i) => (
            <button
              key={`${b.id}-${i}`}
              onClick={() => setExhibitionBuilding(b)}
              className="flex items-center gap-2.5 hover:text-[#f3e5ab] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="text-[#d4af37]">✦</span>
              <span className="font-bold text-[#f5f2eb]">#{padNumber(b.no)}</span>
              <span>{b.nama.toUpperCase()}</span>
              <span className="px-2 py-0.5 rounded bg-[#1d1a14] border border-[#2e2920] text-[10px] text-[#d4af37]">
                {b.didirikan || b.status}
              </span>
            </button>
          ))}
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 sm:pt-14 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-[#d4af37] flex items-center gap-1.5 mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Kronologi Sejarah Arsitektur</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#f5f2eb]">
              Perjalanan Lintas Empat Abad
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#a89f91] max-w-md font-light">
            Pilih periode abad untuk menyaring bangunan berdasarkan masa berdirinya.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ERA_TABS.map((era) => {
            const isSelected = activeEra === era.id;
            return (
              <div
                key={era.id}
                onClick={() => {
                  setActiveEra(era.id);
                  scrollToSection("katalog-kurasi");
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? "bg-gradient-to-br from-[#241f15] to-[#16130d] border-[#d4af37] shadow-lg shadow-[#d4af37]/15 -translate-y-0.5"
                    : "bg-[#12110e] border-[#26221b] hover:border-[#453d30]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#d4af37] mb-1">
                    <span>{era.sub}</span>
                    {isSelected && <span>● Aktif</span>}
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#f5f2eb] mb-1.5">
                    {era.label}
                  </h3>
                  <p className="text-[11px] text-[#9c9283] leading-relaxed line-clamp-3">
                    {era.desc}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-[#242019] flex items-center justify-between text-[11px] font-mono text-[#f3e5ab]">
                  <span>Filter Periode</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#d4af37]" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== 4. INTERACTIVE NUSANTARA MAP SECTION ==================== */}
      <section
        id="peta-nusantara"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-5 sm:space-y-6 scroll-mt-20"
      >
        <div className="p-4 sm:p-8 rounded-3xl border border-[#2e2920] bg-[#12110e]/90 shadow-2xl space-y-5 sm:space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 border-b border-[#242019] pb-4 sm:pb-5">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-[#5a94d6] flex items-center gap-1.5 mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Kartografi Interaktif Nusantara</span>
              </div>
              <h2 className="text-xl sm:text-4xl font-serif font-bold text-[#f5f2eb]">
                Jelajahi peta sebaran
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#a89f91]">
                {mappedCount} titik terpetakan dari {items.length} koleksi.
              </p>
            </div>

            {/* Status Legend Pills */}
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              {(["Nasional", "Provinsi", "Kota", "Kabupaten"] as CagarBudayaStatus[]).map(
                (st) => (
                  <span
                    key={st}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#181612] border border-[#2c271f]"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: getStatusColor(st) }}
                    />
                    <span className="text-[#d1c7b7]">{st}</span>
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
              if (found) setExhibitionBuilding(found);
            }}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] sm:text-xs font-mono text-[#8c8273]">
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
      <footer className="border-t border-[#242019] bg-[#0a0907] py-12 px-4 sm:px-6 lg:px-8 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/40 flex items-center justify-center text-[#f3e5ab]">
                <Award className="w-4 h-4 text-[#d4af37]" />
              </div>
              <span className="font-serif font-bold text-base tracking-wider text-[#f5f2eb]">
                CAGAR BUDAYA · GPIB
              </span>
            </div>
            <p className="text-xs text-[#8c8273] max-w-md">
              Pelestarian dan inventarisasi resmi gedung gereja bersejarah Gereja
              Protestan di Indonesia bagian Barat sebagai warisan budaya bangsa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#a89f91]">
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="hover:text-[#f3e5ab] cursor-pointer"
            >
              ↑ Kembali ke Atas
            </button>
            <span>•</span>
            <button
              onClick={() => onOpenDeckAt(1)}
              className="hover:text-[#f3e5ab] cursor-pointer"
            >
              Mode Slide Deck
            </button>
          </div>
        </div>
      </footer>

      {/* ==================== MUSEUM EXHIBITION MODAL ==================== */}
      <BuildingExhibitionModal
        building={exhibitionBuilding}
        allBuildings={items}
        onClose={() => setExhibitionBuilding(null)}
        onSelectBuilding={(b) => setExhibitionBuilding(b)}
        onFocusOnMap={(id) => {
          setFocusedMapId(id);
          scrollToSection("peta-nusantara");
        }}
      />
    </div>
  );
}
