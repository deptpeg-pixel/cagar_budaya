"use client";

import { CagarBudayaItem } from "@/lib/types";
import MapInteractive from "@/components/MapInteractive";

interface RadarMapTabProps {
  items: CagarBudayaItem[];
  onSelectBuilding: (buildingId: string) => void;
}

/**
 * Interactive nationwide GPS map tab for Big Screen Suite.
 */
export default function RadarMapTab({
  items,
  onSelectBuilding,
}: RadarMapTabProps) {
  return (
    <div className="lg:h-full max-w-7xl mx-auto w-full flex flex-col justify-between gap-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline pb-3">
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

      <div className="flex-1 min-h-[420px] sm:min-h-[500px] h-[calc(100vh-220px)] rounded-2xl border border-outline overflow-hidden shadow-2xl relative">
        <MapInteractive
          items={items}
          height="100%"
          zoomLevel={5}
          onSelectBuilding={onSelectBuilding}
        />
      </div>
    </div>
  );
}

