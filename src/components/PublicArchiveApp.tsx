"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Navbar } from "@/components/Navbar";
import CatalogView from "@/components/CatalogView";
import { CagarBudayaItem } from "@/lib/types";

const DeckView = dynamic(() => import("@/components/DeckView"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center p-12 text-xs font-mono text-ink-secondary">
      Memuat mode presentasi...
    </div>
  ),
});

const OverviewModal = dynamic(() => import("@/components/OverviewModal"), {
  ssr: false,
});

interface PublicArchiveAppProps {
  initialItems: CagarBudayaItem[];
  initialMonumenId?: string | null;
}

export default function PublicArchiveApp({
  initialItems,
  initialMonumenId = null,
}: PublicArchiveAppProps) {
  const items = initialItems;
  // Default to the Luxury Exhibition / Catalog Experience ("grid")
  const [viewMode, setViewMode] = useState<"deck" | "grid">("grid");
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [overviewOpen, setOverviewOpen] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      window.location.hostname !== "localhost"
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Jump to specific slide kind
  const handleJumpToSlide = (
    kind: "cover" | "ledger" | "map" | "stats" | number
  ) => {
    setViewMode("deck");
    if (kind === "cover") setCurrentSlideIndex(0);
    else if (kind === "map") setCurrentSlideIndex(items.length + 1);
    else if (kind === "ledger") setCurrentSlideIndex(items.length + 2);
    else if (kind === "stats") setCurrentSlideIndex(items.length + 3);
    else if (typeof kind === "number") setCurrentSlideIndex(kind);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Jump to specific building slide
  const handleOpenBuildingInDeck = (buildingNo: number) => {
    const idx = items.findIndex((b) => b.no === buildingNo);
    if (idx >= 0) {
      setViewMode("deck");
      setCurrentSlideIndex(1 + idx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Jump to Map slide focusing on building
  const handleOpenMapAt = () => {
    setViewMode("deck");
    setCurrentSlideIndex(items.length + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink grain-overlay">
      {/* Navigation Bar */}
      <Navbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onJumpToSlide={handleJumpToSlide}
        onOpenOverview={() => setOverviewOpen(true)}
        currentSlideIndex={currentSlideIndex}
        itemCount={items.length}
      />

      {/* Main View Mode Content */}
      <div className="flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        {viewMode === "grid" ? (
          <CatalogView
            items={items}
            initialMonumenId={initialMonumenId}
            onOpenDeckAt={handleOpenBuildingInDeck}
            onOpenStats={() => handleJumpToSlide("stats")}
            onOpenMapAt={handleOpenMapAt}
          />
        ) : (
          <DeckView
            items={items}
            currentSlideIndex={currentSlideIndex}
            onSlideChange={setCurrentSlideIndex}
            onOpenOverview={() => setOverviewOpen(true)}
          />
        )}
      </div>

      {/* Quick Overview Modal */}
      <OverviewModal
        isOpen={overviewOpen}
        onClose={() => setOverviewOpen(false)}
        items={items}
        onSelectBuilding={(buildingNo) => {
          handleOpenBuildingInDeck(buildingNo);
        }}
        onSelectSection={(sec) => {
          handleJumpToSlide(sec);
        }}
      />
    </div>
  );
}
