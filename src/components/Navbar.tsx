"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Minimize2,
  ShieldCheck,
  Layers,
  MapPin,
  BookOpen,
  Compass,
  Download,
  MoreHorizontal,
  X,
  Home,
  MonitorPlay,
} from "lucide-react";
import { ThemeSwitcher } from "./ThemeSwitcher";

type MobileDestination = "home" | "sites" | "map" | "slide";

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
  currentSlideIndex: number;
  itemCount: number;
}

export function Navbar({
  viewMode,
  onViewModeChange,
  onJumpToSlide,
  onOpenOverview,
  currentSlideIndex,
  itemCount,
}: NavbarProps) {
  const [activeMobileDestination, setActiveMobileDestination] =
    useState<MobileDestination>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [appInstalled, setAppInstalled] = useState(false);
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [installError, setInstallError] = useState("");
  const [fullscreenSupported, setFullscreenSupported] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [actionError, setActionError] = useState("");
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
    const syncFullscreenState = () => {
      setFullscreenSupported(document.fullscreenEnabled);
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    syncInstalledState();
    syncFullscreenState();
    displayMode.addEventListener("change", syncInstalledState);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    document.addEventListener("fullscreenchange", syncFullscreenState);

    return () => {
      displayMode.removeEventListener("change", syncInstalledState);
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      document.removeEventListener("fullscreenchange", syncFullscreenState);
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

    const heroSection = document.getElementById("hero-beranda");
    const catalogSection = document.getElementById("katalog-kurasi");
    const mapSection = document.getElementById("peta-nusantara");
    if (!catalogSection || !mapSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries.find((entry) => entry.isIntersecting);
        if (visibleSection) {
          if (visibleSection.target.id === "peta-nusantara") {
            setActiveMobileDestination("map");
          } else if (visibleSection.target.id === "katalog-kurasi") {
            setActiveMobileDestination("sites");
          } else {
            setActiveMobileDestination("home");
          }
        }
      },
      { rootMargin: "-72px 0px -55% 0px" }
    );

    if (heroSection) observer.observe(heroSection);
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

  const navigateToHome = () => {
    setActiveMobileDestination("home");
    setMobileMenuOpen(false);
    if (viewMode !== "grid") {
      pendingMobileSectionRef.current = "hero-beranda";
      onViewModeChange("grid");
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateToSites = () => {
    setActiveMobileDestination("sites");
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

  const handleFullscreen = async () => {
    setActionError("");
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Unable to toggle fullscreen mode:", error);
      setActionError("Mode layar penuh tidak dapat digunakan di browser ini.");
    }
  };

  return (
    <>
    <header className="public-header sticky top-0 z-40 w-full border-b border-outline bg-canvas/85 px-4 py-2 backdrop-blur-xl transition-colors duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* Brand */}
          <Link
            href="/"
            onClick={() => {
              setActiveMobileDestination("home");
              setMobileMenuOpen(false);
              onViewModeChange("grid");
            }}
            className="flex shrink-0 items-center gap-2 sm:gap-3 group cursor-pointer"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl overflow-hidden border border-accent/40 group-hover:border-accent shadow-md shadow-accent/10 transition-all flex items-center justify-center bg-surface">
              <img
                src="/favicon.png"
                alt="Logo Cagar Budaya GPIB"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="shrink-0">
              <div className="font-serif text-xs sm:text-base tracking-wide sm:tracking-wider font-bold text-ink group-hover:text-accent-strong transition-colors whitespace-nowrap">
                CAGAR BUDAYA · GPIB
              </div>
              <div className="hidden xl:block text-[9px] font-mono uppercase tracking-widest text-ink-muted -mt-0.5">
                Arsip & Eksibisi Warisan Sejarah
              </div>
            </div>
          </Link>
        </div>

        {/* Primary View Switcher */}
        <nav className="hidden md:flex items-center" aria-label="Navigasi publik">
          <div className="flex items-center gap-1 rounded-xl border border-outline bg-surface p-1">
            <button
              onClick={navigateToHome}
              aria-pressed={viewMode === "grid" && activeMobileDestination === "home"}
              className={`min-h-10 rounded-lg px-3 text-xs flex items-center gap-1.5 font-medium transition-all cursor-pointer whitespace-nowrap ${
                viewMode === "grid" && activeMobileDestination === "home"
                  ? "bg-accent/15 text-accent font-bold"
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              }`}
              title="Kembali ke Beranda & Narasi Utama"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              Beranda
            </button>
            <button
              onClick={navigateToSites}
              aria-pressed={viewMode === "grid" && activeMobileDestination === "sites"}
              className={`min-h-10 rounded-lg px-3 text-xs flex items-center gap-1.5 font-medium transition-all cursor-pointer whitespace-nowrap ${
                viewMode === "grid" && activeMobileDestination === "sites"
                  ? "bg-accent/15 text-accent font-bold"
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              }`}
              title="Buka Daftar Situs & Galeri Cagar Budaya"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Daftar Situs
            </button>
            <button
              onClick={navigateToMap}
              aria-pressed={viewMode === "grid" && activeMobileDestination === "map"}
              className={`min-h-10 rounded-lg px-3 text-xs flex items-center gap-1.5 font-medium transition-all cursor-pointer whitespace-nowrap ${
                viewMode === "grid" && activeMobileDestination === "map"
                  ? "bg-accent/15 text-accent font-bold"
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              }`}
              title="Lihat Peta Sebaran Nusantara"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              Sebaran
            </button>
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              viewMode === "deck" ? navigateToHome() : navigateToSlides()
            }
            aria-label="Tur Sejarah (Mode Presentasi)"
            aria-pressed={viewMode === "deck"}
            title={
              viewMode === "deck"
                ? "Keluar dari Mode Presentasi Tur Sejarah"
                : "Putar Tur Sejarah (Mode Presentasi)"
            }
            className={`min-h-10 min-w-10 lg:px-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl border transition-colors cursor-pointer ${
              viewMode === "deck"
                ? "border-accent bg-accent/15 text-accent"
                : "border-transparent text-ink-secondary hover:bg-surface-raised hover:text-ink"
            }`}
          >
            <MonitorPlay className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline text-xs font-medium">Tur</span>
          </button>
          <ThemeSwitcher />
          {!appInstalled && (
            <button
              type="button"
              onClick={() => void handleInstallApp()}
              aria-label="Instal aplikasi"
              title="Instal aplikasi"
              className="ui-icon-button-quiet min-h-10 min-w-10"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {fullscreenSupported && (
            <button
              type="button"
              onClick={() => void handleFullscreen()}
              aria-label={
                isFullscreen
                  ? "Keluar dari layar penuh"
                  : "Masuk ke layar penuh"
              }
              aria-pressed={isFullscreen}
              title={isFullscreen ? "Keluar dari layar penuh" : "Layar penuh"}
              className="ui-icon-button-quiet min-h-10 min-w-10"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}
          <Link
            href="/admin"
            className="hidden md:inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-3 text-xs font-semibold text-accent-strong hover:bg-accent/20 hover:border-accent transition-colors"
            title="Masuk ke Panel Kelola Admin"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        </div>
      </div>

    </header>

      {viewMode === "deck" && onJumpToSlide && (
        <nav
          aria-label="Navigasi presentasi"
          className="presentation-quick-nav sticky z-30 hidden border-b border-outline bg-canvas/95 backdrop-blur-md md:block"
        >
          <div className="mx-auto flex min-h-12 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
            <span className="mr-2 hidden text-[10px] font-mono uppercase tracking-widest text-ink-muted lg:block">
              Navigasi presentasi
            </span>
            <button
              type="button"
              onClick={() => onJumpToSlide("ledger")}
              aria-current={
                currentSlideIndex === itemCount + 2 ? "page" : undefined
              }
              className={`rounded-lg px-3 py-2 text-xs transition-colors ${
                currentSlideIndex === itemCount + 2
                  ? "bg-accent/15 font-semibold text-accent"
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              }`}
            >
              Daftar Isi
            </button>
            <button
              type="button"
              onClick={() => onJumpToSlide("map")}
              aria-current={
                currentSlideIndex === itemCount + 1 ? "page" : undefined
              }
              className={`rounded-lg px-3 py-2 text-xs transition-colors ${
                currentSlideIndex === itemCount + 1
                  ? "bg-accent/15 font-semibold text-accent"
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              }`}
            >
              Sebaran
            </button>
            <button
              type="button"
              onClick={() => onJumpToSlide("stats")}
              aria-current={
                currentSlideIndex === itemCount + 3 ? "page" : undefined
              }
              className={`rounded-lg px-3 py-2 text-xs transition-colors ${
                currentSlideIndex === itemCount + 3
                  ? "bg-accent/15 font-semibold text-accent"
                  : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
              }`}
            >
              Rekapitulasi
            </button>
          </div>
        </nav>
      )}

      <nav
        aria-label="Navigasi utama"
        className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-outline bg-surface/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <button
          type="button"
          aria-current={
            viewMode === "grid" && activeMobileDestination === "home"
              ? "page"
              : undefined
          }
          onClick={navigateToHome}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent ${
            viewMode === "grid" && activeMobileDestination === "home"
              ? "text-accent"
              : "text-ink-secondary"
          }`}
        >
          <Home className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">Beranda</span>
        </button>
        <button
          type="button"
          aria-current={
            viewMode === "grid" && activeMobileDestination === "sites"
              ? "page"
              : undefined
          }
          onClick={navigateToSites}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent ${
            viewMode === "grid" && activeMobileDestination === "sites"
              ? "text-accent"
              : "text-ink-secondary"
          }`}
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">Daftar Situs</span>
        </button>
        <button
          type="button"
          aria-current={
            viewMode === "grid" && activeMobileDestination === "map"
              ? "page"
              : undefined
          }
          onClick={navigateToMap}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent ${
            viewMode === "grid" && activeMobileDestination === "map"
              ? "text-accent"
              : "text-ink-secondary"
          }`}
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <span className="whitespace-nowrap">Sebaran</span>
        </button>
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-more-menu"
          aria-pressed={mobileMenuOpen}
          onClick={() => {
            setMobileMenuOpen((open) => !open);
          }}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent ${
            mobileMenuOpen || viewMode === "deck"
              ? "text-accent"
              : "text-ink-secondary"
          }`}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">Lainnya</span>
        </button>
      </nav>

      {mobileMenuOpen && (
        <section
          id="mobile-more-menu"
          aria-label="Menu lainnya"
          className="fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.5rem)] z-50 space-y-4 rounded-2xl border border-outline bg-surface p-4 shadow-2xl md:hidden"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">
              Menu lainnya
            </h2>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="rounded-lg p-2 text-ink-secondary hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-outline pt-3">
            <button
              type="button"
              onClick={navigateToSlides}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-outline bg-surface-raised px-3 py-2.5 text-left text-xs text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
              Tur Sejarah
            </button>
            {onOpenOverview && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOverview();
                }}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-outline bg-surface-raised px-3 py-2.5 text-left text-xs text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
                Ringkasan Situs
              </button>
            )}
            {viewMode === "deck" && onJumpToSlide && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpToSlide("ledger");
                  }}
                  className="min-h-11 rounded-xl border border-outline bg-surface-raised px-3 py-2.5 text-left text-xs text-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                  Daftar isi slide
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpToSlide("stats");
                  }}
                  className="min-h-11 rounded-xl border border-outline bg-surface-raised px-3 py-2.5 text-left text-xs text-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                  Rekapitulasi
                </button>
              </>
            )}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-outline bg-surface-raised px-3 py-2.5 text-left text-xs text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
              Panel admin
            </Link>
          </div>
        </section>
      )}

      {actionError && (
        <div
          role="alert"
          className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 rounded-xl border border-danger/40 bg-surface px-4 py-3 text-sm text-danger shadow-xl"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Tutup pesan"
            className="rounded-md p-1 hover:bg-surface-raised"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {installHelpOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-overlay/70 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-help-title"
            className="w-full max-w-sm rounded-2xl border border-outline bg-surface p-5 text-ink shadow-2xl"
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
                className="rounded-lg p-2 text-ink-secondary hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {getInstallInstructions()}
            </p>
            {installError && (
              <p role="alert" className="mt-3 text-sm text-danger">
                {installError}
              </p>
            )}
            <p className="mt-3 text-xs text-ink-muted">
              Instalasi tersedia melalui browser yang mendukung PWA pada situs
              HTTPS.
            </p>
          </section>
        </div>
      )}
    </>
  );
}
