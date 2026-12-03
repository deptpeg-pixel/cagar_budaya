"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { 
  Compass, 
  Printer, 
  Maximize2, 
  ShieldCheck, 
  Sparkles, 
  Layers,
  MapPin,
  BarChart3,
  BookOpen,
  Download,
  MoreHorizontal,
  X
} from "lucide-react";
import { ThemeSwitcher } from "./ThemeSwitcher";

type MobileDestination = "catalog" | "map" | "slide";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isBeforeInstallPromptEvent(
  event: Event
): event is BeforeInstallPromptEvent {
  return (
    "prompt" in event &&
    typeof event.prompt === "function" &&
    "userChoice" in event
  );
}

function getInstallInstructions() {
  if (typeof navigator === "undefined") {
    return "Gunakan menu browser untuk menambahkan aplikasi ke perangkat.";
  }

  const userAgent = navigator.userAgent;
  const isAppleMobile =
    /iphone|ipad|ipod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isAppleMobile) {
    return "Di Safari, tekan Bagikan lalu pilih Tambahkan ke Layar Utama.";
  }
  if (/android/i.test(userAgent)) {
    return "Buka menu browser (⋮), lalu pilih Instal aplikasi atau Tambahkan ke layar utama.";
  }
  if (/macintosh|mac os x/i.test(userAgent)) {
    return "Di Safari, pilih File > Add to Dock. Di Chrome atau Edge, pilih ikon instal di bilah alamat atau menu browser.";
  }
  return "Di Chrome atau Edge, pilih ikon instal di bilah alamat atau buka menu browser lalu pilih Instal aplikasi.";
}

interface NavbarProps {
  viewMode: "deck" | "grid";
  onViewModeChange: (mode: "deck" | "grid") => void;
  onJumpToSlide?: (slideKind: "cover" | "ledger" | "map" | "stats" | number) => void;
  onOpenOverview?: () => void;
}

export function Navbar({
  viewMode,
  onViewModeChange,
  onJumpToSlide,
  onOpenOverview,
}: NavbarProps) {
  const [activeMobileDestination, setActiveMobileDestination] =
    useState<MobileDestination>("catalog");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [appInstalled, setAppInstalled] = useState(false);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [installError, setInstallError] = useState("");
  const pendingMobileSectionRef = useRef<string | null>(null);

  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)");
    const syncInstalledState = () => {
      const appleStandalone =
        "standalone" in navigator && navigator.standalone === true;
      setAppInstalled(displayMode.matches || appleStandalone);
    };
    const handleBeforeInstallPrompt = (event: Event) => {
      if (!isBeforeInstallPromptEvent(event)) return;
      event.preventDefault();
      setInstallPrompt(event);
    };
    const handleAppInstalled = () => {
      setAppInstalled(true);
      setInstallPrompt(null);
      setInstallHelpOpen(false);
    };

    syncInstalledState();
    displayMode.addEventListener("change", syncInstalledState);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      displayMode.removeEventListener("change", syncInstalledState);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (viewMode !== "grid") return;

    const pendingSectionId = pendingMobileSectionRef.current;
    if (pendingSectionId) {
      document.getElementById(pendingSectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      pendingMobileSectionRef.current = null;
    }

    const catalogSection = document.getElementById("katalog-kurasi");
    const mapSection = document.getElementById("peta-nusantara");
    if (!catalogSection || !mapSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries.find((entry) => entry.isIntersecting);
        if (visibleSection) {
          setActiveMobileDestination(
            visibleSection.target.id === "peta-nusantara" ? "map" : "catalog"
          );
        }
      },
      { rootMargin: "-72px 0px -55% 0px" }
    );

    observer.observe(catalogSection);
    observer.observe(mapSection);
    return () => observer.disconnect();
  }, [viewMode]);

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const navigateToCatalog = () => {
    setActiveMobileDestination("catalog");
    setMobileMenuOpen(false);
    if (viewMode !== "grid") {
      pendingMobileSectionRef.current = "katalog-kurasi";
      onViewModeChange("grid");
      return;
    }
    scrollToSection("katalog-kurasi");
  };

  const navigateToMap = () => {
    setActiveMobileDestination("map");
    setMobileMenuOpen(false);
    if (viewMode !== "grid") {
      pendingMobileSectionRef.current = "peta-nusantara";
      onViewModeChange("grid");
      return;
    }
    scrollToSection("peta-nusantara");
  };

  const navigateToSlides = () => {
    setActiveMobileDestination("slide");
    setMobileMenuOpen(false);
    onViewModeChange("deck");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleInstallApp = async () => {
    setMobileMenuOpen(false);
    setInstallError("");

    if (!installPrompt) {
      setInstallHelpOpen(true);
      return;
    }

    const promptEvent = installPrompt;
    setInstallPrompt(null);
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setAppInstalled(true);
    } catch {
      setInstallError(
        "Browser tidak dapat membuka dialog instalasi. Coba gunakan menu browser."
      );
      setInstallHelpOpen(true);
    }
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <>
    <header className="sticky top-0 z-40 w-full border-b border-[#28241d] bg-[#0c0b09]/85 backdrop-blur-xl px-4 py-3 transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Brand */}
        <Link 
          href="/" 
          onClick={() => {
            setActiveMobileDestination("catalog");
            setMobileMenuOpen(false);
            onViewModeChange("grid");
          }}
          className="flex min-w-0 items-center gap-2 sm:gap-3 group cursor-pointer"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl overflow-hidden border border-[#d4af37]/40 group-hover:border-[#d4af37] shadow-md shadow-[#d4af37]/10 transition-all flex items-center justify-center bg-[#14120e]">
            <img 
              src="/favicon.png" 
              alt="Logo Cagar Budaya GPIB" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="min-w-0">
            <div className="font-serif text-xs sm:text-base tracking-wide sm:tracking-wider font-bold text-[#f5f2eb] group-hover:text-[#f3e5ab] transition-colors whitespace-nowrap">
              CAGAR BUDAYA · GPIB
            </div>
            <div className="hidden sm:block text-[9px] font-mono uppercase tracking-widest text-[#9c9283] -mt-0.5">
              Arsip & Eksibisi Warisan Sejarah
            </div>
          </div>
        </Link>

        {/* Navigation Quick Links */}
        <nav className="hidden xl:flex items-center gap-1.5 text-xs text-[#d1c7b7]">
          {onJumpToSlide && (
            <>
              <button
                onClick={() => onJumpToSlide("ledger")}
                className="px-3 py-1.5 rounded-lg hover:bg-[#221f19] hover:text-[#f3e5ab] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Buka Tabel Daftar Isi"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>Daftar Isi</span>
              </button>
              <button
                onClick={() => onJumpToSlide("map")}
                className="px-3 py-1.5 rounded-lg hover:bg-[#221f19] hover:text-[#f3e5ab] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Buka Peta Sebaran"
              >
                <MapPin className="w-3.5 h-3.5 text-[#5a94d6]" />
                <span>Peta Nusantara</span>
              </button>
              <button
                onClick={() => onJumpToSlide("stats")}
                className="px-3 py-1.5 rounded-lg hover:bg-[#221f19] hover:text-[#f3e5ab] flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Buka Rekapitulasi Status"
              >
                <BarChart3 className="w-3.5 h-3.5 text-[#52b788]" />
                <span>Rekapitulasi</span>
              </button>
            </>
          )}

          {onOpenOverview && (
            <button
              onClick={onOpenOverview}
              className="px-3 py-1.5 rounded-lg hover:bg-[#221f19] hover:text-[#f3e5ab] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Ringkasan Cepat 35 Monumen"
            >
              <Compass className="w-3.5 h-3.5 text-[#d97736]" />
              <span>Indeks Cepat</span>
            </button>
          )}
        </nav>

        {/* View Mode Switcher & Tools */}
        <div className="hidden md:flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-[#181612] border border-[#2c271f] rounded-xl p-1">
            <button
              onClick={() => {
                setActiveMobileDestination("catalog");
                onViewModeChange("grid");
              }}
              className={`px-3 py-1 text-xs rounded-lg flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-gradient-to-r from-[#d4af37] to-[#b89225] text-[#0b0a08] shadow-sm font-bold"
                  : "text-[#a89f91] hover:text-[#f5f2eb]"
              }`}
              title="Tampilan Eksibisi Digital Interaktif"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Eksibisi</span>
            </button>
            <button
              onClick={() => {
                setActiveMobileDestination("slide");
                onViewModeChange("deck");
              }}
              className={`px-3 py-1 text-xs rounded-lg flex items-center gap-1.5 font-medium transition-all cursor-pointer ${
                viewMode === "deck"
                  ? "bg-gradient-to-r from-[#d4af37] to-[#b89225] text-[#0b0a08] shadow-sm font-bold"
                  : "text-[#a89f91] hover:text-[#f5f2eb]"
              }`}
              title="Tampilan Slide Presentasi Klasik"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Slide Deck</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5">
            <ThemeSwitcher />

            {!appInstalled && (
              <button
                type="button"
                onClick={() => void handleInstallApp()}
                className="hidden md:flex items-center gap-1.5 rounded-lg border border-[#d4af37]/50 bg-[#d4af37]/10 px-2 py-2 text-xs font-semibold text-[#f3e5ab] transition-colors hover:bg-[#d4af37]/25"
                aria-label="Instal aplikasi Cagar Budaya GPIB"
                title="Instal aplikasi"
              >
                <Download className="h-4 w-4 text-[#d4af37]" />
                <span className="hidden xl:inline">Instal</span>
              </button>
            )}

            <button
              onClick={handlePrint}
              className="hidden sm:flex p-2 rounded-lg border border-[#2c271f] bg-[#161410] text-[#d1c7b7] hover:text-[#f3e5ab] hover:border-[#d4af37]/50 transition-colors cursor-pointer"
              title="Cetak Dokumen atau Simpan PDF"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={handleFullscreen}
              className="hidden sm:flex p-2 rounded-lg border border-[#2c271f] bg-[#161410] text-[#d1c7b7] hover:text-[#f3e5ab] hover:border-[#d4af37]/50 transition-colors cursor-pointer"
              title="Layar Penuh"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Admin Access Button */}
            <Link
              href="/admin"
              className="px-3 py-1.5 text-xs rounded-xl border border-[#d4af37]/50 bg-[#d4af37]/10 hover:bg-[#d4af37]/25 text-[#f3e5ab] flex items-center gap-1.5 font-semibold transition-colors ml-1"
              title="Masuk ke Panel Kelola Admin"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>

    </header>

      <nav
        aria-label="Navigasi utama"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-[var(--card-border)] bg-[var(--card)]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <button
          type="button"
          aria-current={
            viewMode === "grid" && activeMobileDestination === "catalog"
              ? "page"
              : undefined
          }
          onClick={navigateToCatalog}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--gold)] ${
            viewMode === "grid" && activeMobileDestination === "catalog"
              ? "text-[var(--gold)]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <span>Katalog</span>
        </button>
        <button
          type="button"
          aria-current={
            viewMode === "grid" && activeMobileDestination === "map"
              ? "page"
              : undefined
          }
          onClick={navigateToMap}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--gold)] ${
            viewMode === "grid" && activeMobileDestination === "map"
              ? "text-[var(--gold)]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <span>Peta</span>
        </button>
        <button
          type="button"
          aria-current={viewMode === "deck" ? "page" : undefined}
          onClick={navigateToSlides}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--gold)] ${
            viewMode === "deck"
              ? "text-[var(--gold)]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          <Layers className="h-5 w-5" aria-hidden="true" />
          <span>Slide</span>
        </button>
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-more-menu"
          aria-pressed={mobileMenuOpen}
          onClick={() => {
            setMobileMenuOpen((open) => !open);
          }}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--gold)] ${
            mobileMenuOpen
              ? "text-[var(--gold)]"
              : "text-[var(--text-secondary)]"
          }`}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          )}
          <span>Lainnya</span>
        </button>
      </nav>

      {mobileMenuOpen && (
        <section
          id="mobile-more-menu"
          aria-label="Menu lainnya"
          className="fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.5rem)] z-50 space-y-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-4 shadow-2xl md:hidden"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--foreground)]">
              Menu lainnya
            </h2>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--card-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">
              Tema tampilan
            </span>
            <ThemeSwitcher />
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-[var(--card-border)] pt-3">
            {!appInstalled && (
              <button
                type="button"
                onClick={() => void handleInstallApp()}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--gold)]/40 bg-[var(--card-subtle)] px-3 py-2.5 text-left text-xs text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              >
                <Download className="h-4 w-4 shrink-0 text-[var(--gold)]" />
                Instal aplikasi
              </button>
            )}
            {onOpenOverview && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActiveMobileDestination("catalog");
                  onOpenOverview();
                }}
                className="rounded-xl border border-[var(--card-border)] bg-[var(--card-subtle)] px-3 py-2.5 text-left text-xs text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              >
                Indeks cepat
              </button>
            )}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card-subtle)] px-3 py-2.5 text-left text-xs text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
            >
              Panel admin
            </Link>
          </div>
        </section>
      )}

      {installHelpOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-help-title"
            className="w-full max-w-sm rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-5 text-[var(--foreground)] shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="install-help-title" className="font-semibold">
                Instal Cagar Budaya
              </h2>
              <button
                type="button"
                onClick={() => setInstallHelpOpen(false)}
                aria-label="Tutup petunjuk instalasi"
                autoFocus
                className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--card-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {getInstallInstructions()}
            </p>
            {installError && (
              <p role="alert" className="mt-3 text-sm text-red-400">
                {installError}
              </p>
            )}
            <p className="mt-3 text-xs text-[var(--text-muted)]">
              Instalasi tersedia melalui browser yang mendukung PWA pada situs
              HTTPS.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
