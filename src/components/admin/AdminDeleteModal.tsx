"use client";

import { Trash2 } from "lucide-react";
import { CagarBudayaItem } from "@/lib/types";
import { padNumber } from "@/lib/utils";

interface AdminDeleteModalProps {
  item: CagarBudayaItem;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation dialog before permanently deleting a building item.
 */
export default function AdminDeleteModal({
  item,
  onCancel,
  onConfirm,
}: AdminDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-surface border border-danger/40 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center gap-3 text-danger">
          <div className="p-2 rounded-xl bg-danger-surface/50 border border-danger/40">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-serif font-bold text-ink">
            Konfirmasi Hapus Bangunan
          </h3>
        </div>

        <p className="text-xs text-ink-secondary leading-relaxed">
          Apakah Anda yakin ingin menghapus data inventaris{" "}
          <strong className="text-ink font-semibold">
            #{padNumber(item.no)} {item.nama}
          </strong>
          ? Tindakan ini tidak dapat dibatalkan.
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
            Hapus Sekarang
          </button>
        </div>
      </div>
    </div>
  );
}

