"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, ExternalLink, X } from "lucide-react";

export type PolicySlug = "privasi" | "ketentuan" | "sumber";

interface PolicyPageShellProps {
  activeSlug: PolicySlug;
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated: string;
  children: React.ReactNode;
}

const POLICY_TABS: { slug: PolicySlug; href: string; label: string }[] = [
  { slug: "privasi", href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  { slug: "ketentuan", href: "/ketentuan-arsip", label: "Ketentuan Arsip" },
  { slug: "sumber", href: "/sumber-data", label: "Sumber Data & SK" },
];

/**
 * Shared editorial layout for public policy pages featuring a sticky header
 * with persistent title and close (X) button.
 */
export default function PolicyPageShell({
  activeSlug,
  eyebrow,
  title,
  subtitle,
  lastUpdated,
  children,
}: PolicyPageShellProps) {
  const router = useRouter();

  const handleClose = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col font-sans">
      {/* Sticky Header: Title & Close Button */}
      <header className="sticky top-0 z-30 border-b border-outline bg-surface/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase tracking-widest text-accent">
              {eyebrow}
            </div>
            <h1 className="text-base sm:text-xl font-serif font-bold text-ink truncate">
              {title}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup dan kembali"
            title="Tutup (kembali ke beranda)"
            className="shrink-0 w-10 h-10 rounded-xl border border-outline bg-surface-raised hover:border-accent text-ink-secondary hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Policy Cross-Navigation */}
        <nav
          aria-label="Navigasi dokumen kebijakan"
          className="max-w-4xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none"
        >
          {POLICY_TABS.map((tab) => {
            const isActive = tab.slug === activeSlug;
            return (
              <Link
                key={tab.slug}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-accent/15 text-accent-strong border border-accent/40 font-semibold"
                    : "text-ink-secondary hover:text-ink hover:bg-surface-raised border border-transparent"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Main Document Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="space-y-2 border-b border-outline pb-6">
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            {subtitle}
          </p>
          <p className="text-[11px] font-mono text-ink-muted">
            Pembaruan terakhir: {lastUpdated}
          </p>
        </div>

        <article className="space-y-6 text-sm text-ink-secondary leading-relaxed">
          {children}
        </article>
      </main>

      {/* Compact Institutional Footer */}
      <footer className="border-t border-outline bg-surface/60 px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-accent shrink-0" />
            <span className="font-serif font-semibold text-ink">
              Arsip Cagar Budaya · GPIB
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://gpib.or.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-accent-strong hover:underline"
            >
              <span>Portal Resmi GPIB (gpib.or.id)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <Link href="/" className="hover:text-ink underline-offset-4 hover:underline">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

