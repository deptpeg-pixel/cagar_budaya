"use client";

import { useEffect } from "react";
import { Archive } from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { padNumber } from "@/lib/utils";

interface AdminDeleteModalProps {
  item: CagarBudayaItem;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation dialog before soft-deleting (archiving) a building item.
 */
export default function AdminDeleteModal({
  item,
  onCancel,
  onConfirm,
}: AdminDeleteModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Konfirmasi arsipkan ${item.nama}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md bg-surface border border-danger/40 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-3 text-danger">
          <div className="p-2 rounded-xl bg-danger-surface/50 border border-danger/40">
            <Archive className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-ink">
            Konfirmasi Arsipkan Bangunan
          </h3>
        </div>

        <p className="text-xs text-ink-secondary leading-relaxed">
          Data{" "}
          <strong className="text-ink font-semibold">
            #{padNumber(item.no)} {item.nama}
          </strong>{" "}
          tidak akan dihapus permanen dari database, melainkan dipindahkan ke{" "}
          <strong className="text-ink">Arsip</strong>. Data ini tidak akan tampil
          di halaman publik maupun dihitung dalam statistik, dan dapat dipulihkan
          kapan saja.
        </p>

        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-outline bg-surface text-xs text-ink-secondary hover:text-ink cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-danger hover:brightness-110 text-ink text-xs font-semibold cursor-pointer transition-colors"
          >
            Arsipkan Sekarang
          </button>
        </div>
      </div>
    </div>
  );
}
