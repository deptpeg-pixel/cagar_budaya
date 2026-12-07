"use client";

import { useEffect } from "react";
import { MapPin, Upload, X } from "lucide-react";
import {
  CagarBudayaItem,
  CagarBudayaStatus,
  EraArsitektur,
  SkStatus,
} from "@/lib/types";
import {
  extractFoundedYear,
  resolveSkStatus,
  STATUS_LIST,
} from "@/lib/heritage-helpers";
import { padNumber } from "@/lib/utils";
import CustomSelect from "@/components/ui/CustomSelect";

export type AdminFormTab = "info" | "narasi" | "location" | "photos";

interface AdminBuildingFormModalProps {
  isNew: boolean;
  activeTab: AdminFormTab;
  onTabChange: (tab: AdminFormTab) => void;
  formData: Partial<CagarBudayaItem>;
  onFormDataChange: (next: Partial<CagarBudayaItem>) => void;
  isSaving: boolean;
  uploadingFoto: boolean;
  newFotoCaption: string;
  onNewFotoCaptionChange: (val: string) => void;
  newFotoUrl: string;
  onNewFotoUrlChange: (val: string) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onGeocode: () => void;
  onNotify: (type: "success" | "error", message: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

/**
 * 4-tab modal for creating or editing a heritage building record and its media.
 */
export default function AdminBuildingFormModal({
  isNew,
  activeTab,
  onTabChange,
  formData,
  onFormDataChange,
  isSaving,
  uploadingFoto,
  newFotoCaption,
  onNewFotoCaptionChange,
  newFotoUrl,
  onNewFotoUrlChange,
  onFileUpload,
  onGeocode,
  onNotify,
  onClose,
  onSubmit,
}: AdminBuildingFormModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, isSaving]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? "Form pendaftaran bangunan baru" : `Edit ${formData.nama || ""}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-3 sm:p-4"
    >
      <div className="w-full max-w-3xl bg-surface border border-outline rounded-2xl shadow-2xl flex flex-col h-[86dvh] sm:h-[78dvh] max-h-[680px] overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-outline flex items-center justify-between bg-surface">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-accent">
              {isNew
                ? "Tambah Cagar Budaya"
                : `Edit Inventaris #${padNumber(formData.no || 0)}`}
            </span>
            <h2 className="text-lg font-serif font-bold text-ink">
              {isNew ? "Form Pendaftaran Bangunan Baru" : formData.nama}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="p-1.5 rounded-lg bg-surface-raised text-ink-secondary hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="px-2 sm:px-5 border-b border-outline bg-surface grid grid-cols-4 sm:flex items-center sm:gap-5 text-[11px] sm:text-xs font-medium shrink-0">
          {(
            [
              ["info", "Info", "1. Data Pokok"],
              ["narasi", "Narasi", "2. Narasi Sejarah"],
              ["location", "Lokasi", "3. Lokasi & Peta"],
              [
                "photos",
                `Media (${formData.fotos?.length || 0})`,
                `4. Galeri Foto (${formData.fotos?.length || 0})`,
              ],
            ] as [AdminFormTab, string, string][]
          ).map(([tabKey, mobileLabel, desktopLabel]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => onTabChange(tabKey)}
              className={`py-3 px-1 sm:px-0 border-b-2 text-center whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tabKey
                  ? "border-accent text-accent-strong font-semibold"
                  : "border-transparent text-ink-muted hover:text-ink-secondary"
              }`}
            >
              <span className="sm:hidden">{mobileLabel}</span>
              <span className="hidden sm:inline">{desktopLabel}</span>
            </button>
          ))}
        </div>

        {/* Modal Form Body (noValidate prevents native HTML browser tooltips) */}
        <form
          onSubmit={onSubmit}
          noValidate
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          {/* Tab 1: Info */}
          {activeTab === "info" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    No. Urut
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.no || ""}
                    onChange={(e) =>
                      onFormDataChange({
                        ...formData,
                        no: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Nama Jemaat / Gereja
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nama || ""}
                    onChange={(e) =>
                      onFormDataChange({ ...formData, nama: e.target.value })
                    }
                    placeholder="Contoh: GPIB Immanuel, Jakarta"
                    className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Status Penetapan
                  </label>
                  <CustomSelect
                    ariaLabel="Status Penetapan"
                    value={formData.status || "Nasional"}
                    onChange={(val) =>
                      onFormDataChange({
                        ...formData,
                        status: val as CagarBudayaStatus,
                      })
                    }
                    className="mt-1"
                    options={STATUS_LIST.map((st) => ({
                      value: st,
                      label: st,
                    }))}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Dibangun / Didirikan (Teks)
                  </label>
                  <input
                    type="text"
                    value={formData.didirikan || ""}
                    onChange={(e) => {
                      const nextDidirikan = e.target.value;
                      const parsedYear = extractFoundedYear(nextDidirikan);
                      onFormDataChange({
                        ...formData,
                        didirikan: nextDidirikan,
                        tahunDidirikan:
                          parsedYear ?? formData.tahunDidirikan ?? null,
                      });
                    }}
                    placeholder="Contoh: Tahun 1839 atau 23 Oktober 1695"
                    className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Tahun Pendirian (4 Digit)
                  </label>
                  <input
                    type="number"
                    min={1500}
                    max={2099}
                    value={formData.tahunDidirikan ?? ""}
                    onChange={(e) =>
                      onFormDataChange({
                        ...formData,
                        tahunDidirikan: e.target.value
                          ? parseInt(e.target.value, 10)
                          : null,
                      })
                    }
                    placeholder="Contoh: 1695"
                    className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink font-mono focus:outline-none focus:border-accent"
                  />
                  <p className="text-[10px] text-ink-muted mt-1">
                    Terisi otomatis dari teks Didirikan, atau isi manual bila berbeda.
                  </p>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Era / Langgam Arsitektur
                  </label>
                  <CustomSelect
                    ariaLabel="Era atau Langgam Arsitektur"
                    value={formData.eraArsitektur || ""}
                    onChange={(val) =>
                      onFormDataChange({
                        ...formData,
                        eraArsitektur: (val as EraArsitektur) || null,
                      })
                    }
                    className="mt-1"
                    options={[
                      { value: "", label: "Otomatis mengikuti Tahun Pendirian" },
                      {
                        value: "17",
                        label: "Abad XVII · Era Barok & Portugis (< 1700)",
                      },
                      {
                        value: "18",
                        label: "Abad XVIII · Era Kubah Oktagonal (1700–1799)",
                      },
                      {
                        value: "19",
                        label: "Abad XIX · Era Klasikisme & Neo-Gotik (1800–1899)",
                      },
                      {
                        value: "20",
                        label: "Abad XX+ · Era Art Deco & Modern Tropis (1900+)",
                      },
                    ]}
                  />
                  <p className="text-[10px] text-ink-muted mt-1">
                    Pilih manual jika gaya arsitektur berbeda dari tahun berdirinya.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Surat Keputusan (SK)
                  </label>
                  <input
                    type="text"
                    value={formData.sk || ""}
                    onChange={(e) =>
                      onFormDataChange({ ...formData, sk: e.target.value })
                    }
                    placeholder="Contoh: Kepmendikbud No:184/M/2017"
                    className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Tanggal SK
                  </label>
                  <input
                    type="text"
                    value={formData.tglSK || ""}
                    onChange={(e) =>
                      onFormDataChange({ ...formData, tglSK: e.target.value })
                    }
                    placeholder="Contoh: 24 September 2018"
                    className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono text-ink-secondary uppercase">
                    Status Dokumen SK (Indikator Publik)
                  </label>
                  <CustomSelect
                    ariaLabel="Status Dokumen SK"
                    value={formData.skStatus || resolveSkStatus(formData)}
                    onChange={(val) =>
                      onFormDataChange({
                        ...formData,
                        skStatus: val as SkStatus,
                      })
                    }
                    className="mt-1"
                    options={[
                      { value: "resmi", label: "✓ SK Penetapan Resmi" },
                      { value: "proses", label: "⏳ Dalam Proses Penetapan" },
                      { value: "belum", label: "— Belum Ada SK" },
                    ]}
                  />
                </div>

                <div>
                  <span className="block text-[11px] font-mono text-ink-secondary uppercase">
                    Tampilkan Nomor SK di Publik
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(formData.showSkPublic)}
                    onClick={() =>
                      onFormDataChange({
                        ...formData,
                        showSkPublic: !formData.showSkPublic,
                      })
                    }
                    className={`w-full min-h-11 mt-1 px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      formData.showSkPublic
                        ? "border-status-city/50 bg-status-city/15 text-status-city-strong font-semibold"
                        : "border-outline bg-surface text-ink-secondary hover:border-accent/60"
                    }`}
                  >
                    <span className="truncate">
                      {formData.showSkPublic
                        ? "Ya · Tampilkan Nomor SK"
                        : "Tidak · Hanya Status"}
                    </span>
                    <span
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        formData.showSkPublic
                          ? "bg-status-city justify-end"
                          : "bg-outline justify-start"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-surface shadow" />
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-ink-secondary uppercase">
                  Keterangan Tambahan
                </label>
                <input
                  type="text"
                  value={formData.ket || ""}
                  onChange={(e) =>
                    onFormDataChange({ ...formData, ket: e.target.value })
                  }
                  placeholder="Catatan status penetapan atau pembaruan"
                  className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                />
              </div>
            </div>
          )}

          {/* Tab 2: Narasi */}
          {activeTab === "narasi" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono text-ink-secondary uppercase">
                  Narasi Sejarah Berdirinya &amp; Arsitektur
                </label>
                <span className="text-[10px] text-ink-muted">
                  Ditampilkan di slide utama bangunan
                </span>
              </div>
              <textarea
                rows={8}
                value={formData.narasi || ""}
                onChange={(e) =>
                  onFormDataChange({ ...formData, narasi: e.target.value })
                }
                placeholder="Tuliskan latar belakang sejarah, arsitek perancang, gaya arsitektur, dan peranan penting gedung gereja ini..."
                className="w-full bg-surface border border-outline focus:border-accent rounded-xl p-3 text-xs text-ink focus:outline-none leading-relaxed font-light"
              />
            </div>
          )}

          {/* Tab 3: Location */}
          {activeTab === "location" && (
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-mono text-ink-secondary uppercase">
                  Alamat Lengkap
                </label>
                <input
                  type="text"
                  value={formData.alamat || ""}
                  onChange={(e) =>
                    onFormDataChange({ ...formData, alamat: e.target.value })
                  }
                  placeholder="Jl. Medan Merdeka Timur No.10, Gambir, Jakarta Pusat"
                  className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                />
              </div>

              <div className="p-4 rounded-xl border border-outline bg-surface space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">
                    Titik Koordinat Geografis
                  </span>
                  <button
                    type="button"
                    onClick={onGeocode}
                    className="px-3 py-1.5 rounded-lg bg-accent/15 text-accent-strong border border-accent/30 hover:bg-accent/25 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>⌖ Cari Titik Otomatis (Nominatim)</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-mono text-ink-muted uppercase">
                      Latitude (Lintang)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.lat != null ? formData.lat : ""}
                      onChange={(e) =>
                        onFormDataChange({
                          ...formData,
                          lat: e.target.value
                            ? parseFloat(e.target.value)
                            : null,
                        })
                      }
                      placeholder="-6.1753"
                      className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink font-mono focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-ink-muted uppercase">
                      Longitude (Bujur)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.lng != null ? formData.lng : ""}
                      onChange={(e) =>
                        onFormDataChange({
                          ...formData,
                          lng: e.target.value
                            ? parseFloat(e.target.value)
                            : null,
                        })
                      }
                      placeholder="106.8289"
                      className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink font-mono focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Photos & Media */}
          {activeTab === "photos" && (
            <div className="space-y-5">
              {/* Direct Cloud Upload */}
              <div className="p-4 rounded-xl border border-dashed border-outline-strong bg-surface space-y-3">
                <div className="text-xs font-semibold text-ink flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Upload className="w-4 h-4 text-accent" />
                    <span>Unggah Gambar / Media ke Supabase Storage</span>
                  </span>
                  <span className="text-[10px] font-mono text-status-city px-2 py-0.5 rounded bg-status-city/10 border border-status-city/30">
                    Bucket: cagar-budaya-photos
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    placeholder="Keterangan / caption media (opsional)..."
                    value={newFotoCaption}
                    onChange={(e) => onNewFotoCaptionChange(e.target.value)}
                    className="flex-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                  <label className="px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-bold hover:brightness-110 flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingFoto
                        ? "Mengunggah..."
                        : "Pilih File Gambar / Video (Bisa Multi-Select)"}
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      disabled={uploadingFoto}
                      onChange={onFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* External URL Input */}
                <div className="pt-2 border-t border-outline flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="url"
                    placeholder="Atau tempel URL gambar/media eksternal (https://...)"
                    value={newFotoUrl}
                    onChange={(e) => onNewFotoUrlChange(e.target.value)}
                    className="flex-1 bg-surface border border-outline rounded-xl px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFotoUrl.trim()) return;
                      const currentFotos = formData.fotos || [];
                      onFormDataChange({
                        ...formData,
                        fotos: [
                          ...currentFotos,
                          {
                            id: "url_" + Date.now(),
                            src: newFotoUrl.trim(),
                            cap: newFotoCaption || formData.nama || "",
                            isMain: currentFotos.length === 0,
                          },
                        ],
                      });
                      onNewFotoUrlChange("");
                      onNewFotoCaptionChange("");
                      onNotify(
                        "success",
                        "URL gambar berhasil ditambahkan ke daftar!"
                      );
                    }}
                    className="px-3.5 py-1.5 rounded-xl border border-accent/50 bg-accent/15 hover:bg-accent/30 text-accent-strong text-xs font-semibold cursor-pointer transition-colors"
                  >
                    + Tambah URL
                  </button>
                </div>

                <p className="text-[10px] text-ink-muted">
                  Mendukung <strong>Multi-Upload</strong> foto &amp; video sekaligus. Batas ukuran:{" "}
                  <strong>Gambar maks. 8 MB</strong> (JPG, PNG, WEBP, AVIF, SVG) dan{" "}
                  <strong>Video maks. 50 MB</strong> (MP4, WEBM, MOV). File otomatis disimpan di Supabase Cloud Storage.
                </p>
              </div>

              {/* Existing Photos List */}
              <div>
                <h3 className="text-xs font-mono uppercase text-ink-secondary mb-2">
                  Daftar Foto &amp; Media Terdaftar ({formData.fotos?.length || 0})
                </h3>

                {!formData.fotos || formData.fotos.length === 0 ? (
                  <div className="p-8 text-center border border-outline rounded-xl bg-surface text-xs text-ink-muted">
                    Belum ada foto yang diunggah untuk bangunan ini.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {formData.fotos.map((foto, fIdx) => {
                      const isVideo = /\.(mp4|webm|mov|mkv)$/i.test(foto.src);
                      return (
                        <div
                          key={fIdx}
                          className={`p-3 rounded-xl border flex gap-3 items-start justify-between ${
                            fIdx === 0
                              ? "border-accent bg-surface"
                              : "border-outline bg-surface"
                          }`}
                        >
                          {isVideo ? (
                            <div className="w-16 h-16 rounded-lg bg-overlay flex items-center justify-center flex-shrink-0 relative overflow-hidden border border-outline-strong">
                              <video
                                src={foto.src}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-overlay/80 text-[8px] font-mono text-accent-strong">
                                VIDEO
                              </span>
                            </div>
                          ) : (
                            <img
                              src={foto.src}
                              alt=""
                              className="w-16 h-16 rounded-lg object-cover bg-overlay flex-shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-mono text-accent font-bold">
                                {fIdx === 0
                                  ? "★ SAMPUL UTAMA"
                                  : isVideo
                                  ? `Video #${fIdx + 1}`
                                  : `Media #${fIdx + 1}`}
                              </span>
                              {fIdx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const list = [...(formData.fotos || [])];
                                    const [picked] = list.splice(fIdx, 1);
                                    list.unshift(picked);
                                    onFormDataChange({
                                      ...formData,
                                      fotos: list,
                                      mainIdx: 0,
                                    });
                                  }}
                                  className="text-[10px] font-mono text-status-provincial hover:underline cursor-pointer"
                                >
                                  Jadikan Sampul
                                </button>
                              )}
                            </div>
                            <input
                              type="text"
                              value={foto.cap || ""}
                              placeholder="Tulis caption..."
                              onChange={(e) => {
                                const updated = [...(formData.fotos || [])];
                                updated[fIdx] = {
                                  ...updated[fIdx],
                                  cap: e.target.value,
                                };
                                onFormDataChange({
                                  ...formData,
                                  fotos: updated,
                                });
                              }}
                              className="w-full mt-1 bg-surface border border-outline rounded px-2 py-1 text-[11px] text-ink"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = formData.fotos?.filter(
                                (_, idx) => idx !== fIdx
                              );
                              onFormDataChange({
                                ...formData,
                                fotos: updated,
                              });
                            }}
                            className="p-1 rounded bg-danger-surface/40 text-danger hover:bg-danger transition-colors cursor-pointer"
                            title="Hapus foto ini"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Submit Buttons */}
          <div className="pt-4 border-t border-outline flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl border border-outline bg-surface text-xs text-ink-secondary hover:text-ink cursor-pointer transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving || uploadingFoto}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-semibold hover:brightness-110 shadow-lg cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

