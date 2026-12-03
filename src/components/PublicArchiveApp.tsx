"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import DeckView from "@/components/DeckView";
import CatalogView from "@/components/CatalogView";
import OverviewModal from "@/components/OverviewModal";
import { CagarBudayaItem } from "@/lib/types";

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
    else if (kind === "ledger") setCurrentSlideIndex(1);
    else if (kind === "map") setCurrentSlideIndex(2);
    else if (kind === "stats") setCurrentSlideIndex(3 + items.length);
    else if (typeof kind === "number") setCurrentSlideIndex(kind);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Jump to specific building slide
  const handleOpenBuildingInDeck = (buildingNo: number) => {
    const idx = items.findIndex((b) => b.no === buildingNo);
    if (idx >= 0) {
      setViewMode("deck");
      setCurrentSlideIndex(3 + idx);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Jump to Map slide focusing on building
  const handleOpenMapAt = () => {
    setViewMode("deck");
    setCurrentSlideIndex(2);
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
            onStartTour={() => handleJumpToSlide(items.length > 0 ? 3 : 0)}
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
