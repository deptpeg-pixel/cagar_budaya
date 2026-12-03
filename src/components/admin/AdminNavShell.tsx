"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  LayoutList,
  LogOut,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { typography } from "@/lib/design-tokens/typography";

interface AdminNavShellProps {
  totalCount: number;
  onCreateNew: () => void;
  onOpenBigScreen: () => void;
  onExportJSON: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

/**
 * Responsive navigation shell for the Admin dashboard:
 * - Desktop (md+): Fixed left sidebar + contextual top bar
 * - Mobile (<md): Compact 1-row top header + fixed 4-tab bottom nav + "Lainnya" sheet
 */
export default function AdminNavShell({
  totalCount,
  onCreateNew,
  onOpenBigScreen,
  onExportJSON,
  onLogout,
  children,
}: AdminNavShellProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col md:flex-row font-sans">
      {/* ==================== DESKTOP SIDEBAR (md+) ==================== */}
      <aside
        className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 border-r border-outline bg-surface transition-[width] duration-200 overflow-hidden ${
          collapsed ? "md:w-[72px]" : "md:w-64"
        }`}
      >
        {/* Brand Header (Clickable to collapse/expand sidebar without shifting icons) */}
        <div className="h-[76px] px-[18px] border-b border-outline flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            title={collapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
            className="w-full flex items-center gap-2.5 rounded-xl py-1 hover:bg-surface-raised/70 transition-colors cursor-pointer text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent-strong shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div
              className={`min-w-0 transition-opacity duration-150 ${
                collapsed ? "opacity-0 pointer-events-none" : "opacity-100"
              }`}
            >
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-sm font-semibold text-ink truncate">
                  Panel Kurator
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-accent/20 text-accent-strong border border-accent/30">
                  ADMIN
                </span>
              </div>
              <p
                className={`${typography.styles.eyebrow} text-status-city flex items-center gap-1 mt-0.5 whitespace-nowrap`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-status-city animate-pulse shrink-0" />
                <span>Supabase Aktif</span>
              </p>
            </div>
          </button>
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Navigasi Admin Desktop"
          className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-6"
        >
          {/* Menu Utama */}
          <div className="space-y-1.5">
            <div className="h-4 flex items-center px-2.5 text-[10px] font-mono uppercase tracking-widest text-ink-muted whitespace-nowrap">
              {collapsed ? (
                <span className="w-full border-t border-outline/70" />
              ) : (
                "Menu Utama"
              )}
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              title={`Inventaris Situs (${totalCount})`}
              className="w-full h-10 px-3 flex items-center justify-between gap-2.5 rounded-xl bg-accent/15 border border-accent/40 text-xs font-semibold text-accent-strong cursor-pointer whitespace-nowrap"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <LayoutList className="w-4 h-4 text-accent shrink-0" />
                {!collapsed && <span className="truncate">Inventaris Situs</span>}
              </span>
              {!collapsed && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-accent/20 shrink-0">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenBigScreen}
              title="Layar Lebar (Suite)"
              className="w-full h-10 px-3 flex items-center gap-2.5 rounded-xl border border-transparent hover:border-outline hover:bg-surface-raised text-xs font-medium text-ink-secondary hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-accent shrink-0" />
              {!collapsed && <span className="truncate">Layar Lebar (Suite)</span>}
            </button>
          </div>

          {/* Aksi Cepat */}
          <div className="space-y-1.5">
            <div className="h-4 flex items-center px-2.5 text-[10px] font-mono uppercase tracking-widest text-ink-muted whitespace-nowrap">
              {collapsed ? (
                <span className="w-full border-t border-outline/70" />
              ) : (
                "Aksi Cepat"
              )}
            </div>
            <button
              type="button"
              onClick={onCreateNew}
              title="Tambah Bangunan Baru"
              className="w-full h-10 px-3 flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-semibold hover:brightness-110 shadow-md shadow-accent/20 transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Tambah Bangunan Baru</span>}
            </button>

            <button
              type="button"
              onClick={onExportJSON}
              title="Cadangan JSON"
              className="w-full h-10 px-3 flex items-center gap-2.5 rounded-xl border border-outline bg-surface hover:border-accent text-xs font-medium text-ink-secondary hover:text-accent-strong transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Cadangan JSON</span>}
            </button>
          </div>
        </nav>

        {/* System Footer */}
        <div className="p-4 border-t border-outline space-y-2 shrink-0">
          <div className="h-9 flex items-center justify-between px-0.5 whitespace-nowrap">
            {!collapsed && (
              <span className="text-xs text-ink-secondary pl-2">Tampilan Tema</span>
            )}
            <ThemeSwitcher />
          </div>

          <Link
            href="/"
            title="Lihat Situs Publik"
            className="w-full h-10 px-3 flex items-center gap-2.5 rounded-xl border border-outline bg-surface-raised/60 hover:border-accent text-xs font-medium text-ink-secondary hover:text-ink transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">Lihat Situs Publik</span>}
          </Link>

          <button
            type="button"
            onClick={onLogout}
            title="Keluar"
            className="w-full h-10 px-3 flex items-center gap-2.5 rounded-xl border border-danger/40 bg-danger-surface/20 hover:bg-danger-surface/40 text-xs font-medium text-danger transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">Keluar</span>}
          </button>
        </div>
      </aside>

      {/* ==================== MOBILE TOP HEADER (<md) ==================== */}
      <header className="md:hidden sticky top-0 z-30 border-b border-outline bg-surface/95 backdrop-blur-md px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/50 flex items-center justify-center text-accent-strong shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xs font-semibold text-ink truncate">
                  Admin Cagar Budaya
                </h1>
                <span className="w-1.5 h-1.5 rounded-full bg-status-city animate-pulse shrink-0" />
              </div>
              <p className="text-[10px] font-mono text-ink-muted truncate">
                {totalCount} Situs Aktif
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== MAIN WORKSPACE ==================== */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-200 ${
          collapsed ? "md:pl-[72px]" : "md:pl-64"
        }`}
      >
        {children}
      </div>

      {/* ==================== MOBILE BOTTOM NAV (<md) ==================== */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="md:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-outline bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => {
            setMoreOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex flex-col items-center justify-center gap-1 min-h-14 py-2 text-[11px] font-semibold text-accent-strong cursor-pointer"
        >
          <LayoutList className="w-5 h-5" />
          <span>Inventaris</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMoreOpen(false);
            onCreateNew();
          }}
          className="flex flex-col items-center justify-center gap-1 min-h-14 py-2 text-[11px] font-medium text-ink-secondary hover:text-ink cursor-pointer"
        >
          <Plus className="w-5 h-5 text-accent" />
          <span>Tambah</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMoreOpen(false);
            onOpenBigScreen();
          }}
          className="flex flex-col items-center justify-center gap-1 min-h-14 py-2 text-[11px] font-medium text-ink-secondary hover:text-ink cursor-pointer"
        >
          <Sparkles className="w-5 h-5 text-accent" />
          <span>Layar Lebar</span>
        </button>

        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          aria-expanded={moreOpen}
          aria-controls="admin-mobile-more-menu"
          className={`flex flex-col items-center justify-center gap-1 min-h-14 py-2 text-[11px] font-medium cursor-pointer ${
            moreOpen ? "text-accent-strong" : "text-ink-secondary"
          }`}
        >
          {moreOpen ? <X className="w-5 h-5" /> : <MoreHorizontal className="w-5 h-5" />}
          <span>Lainnya</span>
        </button>
      </nav>

      {/* Mobile "Lainnya" Sheet */}
      {moreOpen && (
        <section
          id="admin-mobile-more-menu"
          aria-label="Menu admin lainnya"
          className="md:hidden fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.5rem)] z-50 space-y-3 rounded-2xl border border-outline bg-surface p-4 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Menu Lainnya</h2>
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              aria-label="Tutup menu"
              className="rounded-lg p-1.5 text-ink-secondary hover:bg-surface-raised"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-outline pt-3">
            <div className="col-span-2 flex items-center justify-between rounded-xl border border-outline bg-surface-raised px-3 py-2">
              <span className="text-xs text-ink">Tampilan Tema</span>
              <ThemeSwitcher />
            </div>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onExportJSON();
              }}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-outline bg-surface-raised px-3 py-2 text-left text-xs text-ink"
            >
              <Download className="h-4 w-4 text-accent" />
              <span>Cadangan JSON</span>
            </button>

            <Link
              href="/"
              onClick={() => setMoreOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-outline bg-surface-raised px-3 py-2 text-left text-xs text-ink"
            >
              <ArrowLeft className="h-4 w-4 text-accent" />
              <span>Situs Publik</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onLogout();
              }}
              className="col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-danger/40 bg-danger-surface/20 px-3 py-2 text-xs font-semibold text-danger"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar dari Admin</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

