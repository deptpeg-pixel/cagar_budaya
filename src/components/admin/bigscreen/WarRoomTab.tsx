"use client";

import { Building2 } from "lucide-react";
import { STATUS_LIST } from "@/lib/heritage-helpers";
import { getStatusColor, padNumber } from "@/lib/utils";

export interface BigScreenAnalytics {
  statusCounts: Record<string, number>;
  withPhoto: number;
  withCoords: number;
  centuries: Record<string, number>;
}

interface WarRoomTabProps {
  totalItems: number;
  analytics: BigScreenAnalytics;
  onOpenSpotlight: () => void;
}

/**
 * Executive analytics overview tab showing status distribution and historical eras.
 */
export default function WarRoomTab({
  totalItems,
  analytics,
  onOpenSpotlight,
}: WarRoomTabProps) {
  return (
    <div className="lg:h-full max-w-7xl mx-auto w-full flex flex-col justify-between gap-6 overflow-y-auto animate-fade-in">
      {/* 4 Big Impact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-2xl border border-accent/40 bg-gradient-to-br from-surface to-surface shadow-xl relative overflow-hidden">
          <div className="text-xs font-mono uppercase tracking-widest text-accent">
            Total Bangunan Cagar Budaya
          </div>
          <div className="text-5xl sm:text-6xl font-serif font-bold text-accent-strong my-2">
            {padNumber(totalItems)}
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
            {analytics.statusCounts["Nasional"] || 0}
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
        <div className="p-6 rounded-2xl border border-outline bg-surface/90 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-outline pb-3">
            <span className="font-serif font-bold text-lg text-ink">
              Pembagian Kategori Penetapan
            </span>
            <span className="text-xs font-mono text-accent">REGULASI RESMI</span>
          </div>

          <div className="space-y-3">
            {STATUS_LIST.map((st) => {
              const count = analytics.statusCounts[st] || 0;
              const pct = Math.round((count / (totalItems || 1)) * 100);
              return (
                <div key={st} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-ink font-semibold">{st}</span>
                    <span className="text-accent">
                      {count} Bangunan ({pct}%)
                    </span>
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
              const pct = Math.round((count / (totalItems || 1)) * 100);
              return (
                <div
                  key={era}
                  className="p-2.5 rounded-xl border border-outline bg-surface flex items-center justify-between text-xs font-mono"
                >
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
          type="button"
          onClick={onOpenSpotlight}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-bold hover:brightness-110 shadow-lg shadow-accent/20 cursor-pointer transition-all"
        >
          Buka Teater Spotlight ➔
        </button>
      </div>
    </div>
  );
}

