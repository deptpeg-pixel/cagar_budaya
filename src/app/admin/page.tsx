"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  Plus,
  Search,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";
import AdminNavShell from "@/components/admin/AdminNavShell";
import AdminStatsGrid, {
  AdminQuickFilter,
} from "@/components/admin/AdminStatsGrid";
import AdminBuildingList from "@/components/admin/AdminBuildingList";
import AdminBuildingDetailModal from "@/components/admin/AdminBuildingDetailModal";
import AdminBuildingFormModal, {
  AdminFormTab,
} from "@/components/admin/AdminBuildingFormModal";
import AdminDeleteModal from "@/components/admin/AdminDeleteModal";
import CustomSelect from "@/components/ui/CustomSelect";

const BigScreenPresentation = dynamic(
  () => import("@/components/admin/BigScreenPresentation"),
  { ssr: false }
);
import {
  CagarBudayaItem,
  CagarBudayaStatus,
  EraArsitektur,
} from "@/lib/types";
import {
  fetchAllBangunan,
  saveBangunanItem,
  deleteBangunanItem,
  uploadBangunanMediaBatch,
} from "@/lib/supabase/service";
import {
  extractFoundedYear,
  resolveSkStatus,
  STATUS_LIST,
} from "@/lib/heritage-helpers";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [items, setItems] = useState<CagarBudayaItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("Semua");
  const [quickFilter, setQuickFilter] = useState<AdminQuickFilter>("all");
  const [showArchived, setShowArchived] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modal states
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bigScreenOpen, setBigScreenOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<CagarBudayaItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminFormTab>("info");

  // Edit form state
  const [formData, setFormData] = useState<Partial<CagarBudayaItem>>({});
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [newFotoCaption, setNewFotoCaption] = useState("");
  const [newFotoUrl, setNewFotoUrl] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAllBangunan(true);
      setItems(data);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Verify admin session on mount
  useEffect(() => {
    const verifySession = async () => {
      if (!isSupabaseConfigured || !supabase) {
        router.push("/admin/login");
        return;
      }
      const { data } = await supabase.auth.getSession();
      const appMetadata = data.session?.user.app_metadata;
      const role = appMetadata?.role;
      const roles = Array.isArray(appMetadata?.roles) ? appMetadata.roles : [];
      const isAdmin =
        role === "admin" ||
        role === "administrator" ||
        roles.includes("admin") ||
        roles.includes("administrator");
      if (!data.session || !isAdmin) {
        await supabase.auth.signOut();
        router.push("/admin/login");
        return;
      }
      setIsCheckingAuth(false);
      loadData();
    };
    verifySession();
  }, [router, loadData]);

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
  };

  const notifyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotification = useCallback(
    (type: "success" | "error", message: string) => {
      if (notifyTimerRef.current) clearTimeout(notifyTimerRef.current);
      setNotification({ type, message });
      notifyTimerRef.current = setTimeout(() => {
        setNotification(null);
      }, 4500);
    },
    []
  );

  const handleOpenDetail = (item: CagarBudayaItem) => {
    setActiveItem(item);
    setDetailModalOpen(true);
  };

  const handleOpenCreate = () => {
    const maxNo = items.reduce((max, b) => Math.max(max, b.no || 0), 0);
    const newItem: CagarBudayaItem = {
      id: "b" + (maxNo + 1),
      no: maxNo + 1,
      nama: "",
      didirikan: "",
      status: "Nasional",
      sk: "",
      tglSK: "",
      skStatus: "belum",
      showSkPublic: false,
      ket: "",
      alamat: "",
      narasi: "",
      lat: null,
      lng: null,
      fotos: [],
      mainIdx: 0,
      fit: "contain",
      archived: false,
      archivedAt: null,
    };
    setActiveItem(newItem);
    setFormData(newItem);
    setIsNew(true);
    setActiveTab("info");
    setDetailModalOpen(false);
    setEditModalOpen(true);
  };

  const handleOpenEdit = (item: CagarBudayaItem) => {
    setActiveItem(item);
    setFormData({ ...item });
    setIsNew(false);
    setActiveTab("info");
    setDetailModalOpen(false);
    setEditModalOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const nextNo = Number(formData.no) || 0;
    if (nextNo < 1) {
      setActiveTab("info");
      showNotification("error", "Nomor urut bangunan wajib diisi (minimal 1)");
      return;
    }

    if (!formData.nama?.trim()) {
      setActiveTab("info");
      showNotification("error", "Nama bangunan / jemaat wajib diisi");
      return;
    }

    const duplicateNo = items.find(
      (b) => b.no === nextNo && b.id !== formData.id
    );
    if (duplicateNo) {
      setActiveTab("info");
      showNotification(
        "error",
        `Nomor urut #${nextNo} sudah digunakan oleh ${duplicateNo.nama}`
      );
      return;
    }

    setIsSaving(true);
    try {
      const itemToSave: CagarBudayaItem = {
        id: formData.id || "b" + nextNo,
        no: nextNo,
        nama: formData.nama || "",
        didirikan: formData.didirikan || "",
        tahunDidirikan:
          formData.tahunDidirikan &&
          formData.tahunDidirikan >= 1500 &&
          formData.tahunDidirikan <= 2099
            ? formData.tahunDidirikan
            : extractFoundedYear(formData.didirikan),
        eraArsitektur: (formData.eraArsitektur as EraArsitektur) || null,
        status: (formData.status as CagarBudayaStatus) || "Nasional",
        sk: formData.sk || "",
        tglSK: formData.tglSK || "",
        skStatus: formData.skStatus || resolveSkStatus(formData),
        showSkPublic: Boolean(formData.showSkPublic),
        ket: formData.ket || "",
        alamat: formData.alamat || "",
        narasi: formData.narasi || "",
        lat: formData.lat != null ? Number(formData.lat) : null,
        lng: formData.lng != null ? Number(formData.lng) : null,
        fotos: formData.fotos || [],
        mainIdx: formData.mainIdx || 0,
        fit: formData.fit || "contain",
        archived: Boolean(formData.archived),
        archivedAt: formData.archivedAt || null,
      };

      const res = await saveBangunanItem(itemToSave);
      if (res.success) {
        showNotification(
          "success",
          isNew
            ? "Bangunan berhasil ditambahkan!"
            : "Data bangunan berhasil diperbarui!"
        );
        setEditModalOpen(false);
        loadData();
      } else {
        showNotification("error", res.error || "Gagal menyimpan data");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (!activeItem) return;
    const res = await deleteBangunanItem(activeItem.id);
    if (res.success) {
      showNotification(
        "success",
        "Bangunan dipindahkan ke Arsip dan disembunyikan dari publik"
      );
      setDeleteModalOpen(false);
      setDetailModalOpen(false);
      loadData();
    } else {
      showNotification("error", res.error || "Gagal mengarsipkan");
    }
  };

  const handleRestoreItem = async (item: CagarBudayaItem) => {
    const res = await saveBangunanItem({
      ...item,
      archived: false,
      archivedAt: null,
    });
    if (res.success) {
      showNotification(
        "success",
        `#${item.no} ${item.nama} berhasil dipulihkan ke daftar publik`
      );
      setDetailModalOpen(false);
      loadData();
    } else {
      showNotification("error", res.error || "Gagal memulihkan data");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !formData.id) return;

    const files = Array.from(fileList);
    for (const f of files) {
      const isVideo =
        f.type.startsWith("video/") || /\.(mp4|webm|mov|mkv)$/i.test(f.name);
      const isImage =
        f.type.startsWith("image/") ||
        /\.(jpg|jpeg|png|webp|avif|svg|gif)$/i.test(f.name);
      if (isImage && f.size > 8 * 1024 * 1024) {
        showNotification(
          "error",
          `Gambar "${f.name}" melebihi batas 8 MB (${(f.size / (1024 * 1024)).toFixed(1)} MB)`
        );
        e.target.value = "";
        return;
      }
      if (isVideo && f.size > 50 * 1024 * 1024) {
        showNotification(
          "error",
          `Video "${f.name}" melebihi batas 50 MB (${(f.size / (1024 * 1024)).toFixed(1)} MB)`
        );
        e.target.value = "";
        return;
      }
    }

    setUploadingFoto(true);
    try {
      const res = await uploadBangunanMediaBatch(
        formData.id,
        files,
        newFotoCaption
      );
      if (res.success && res.fotos && res.fotos.length > 0) {
        const currentFotos = formData.fotos || [];
        setFormData({ ...formData, fotos: [...currentFotos, ...res.fotos] });
        setNewFotoCaption("");
        showNotification(
          "success",
          `Berhasil mengunggah ${res.fotos.length} media ke Supabase Storage!`
        );
      } else {
        showNotification("error", res.error || "Gagal mengunggah media");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error upload";
      showNotification("error", msg);
    } finally {
      setUploadingFoto(false);
      e.target.value = "";
    }
  };

  const handleGeocode = async () => {
    const query = formData.alamat || formData.nama;
    if (!query) {
      showNotification(
        "error",
        "Isi alamat atau nama gedung terlebih dahulu untuk mencari titik"
      );
      return;
    }

    try {
      showNotification("success", "Mencari koordinat di OpenStreetMap...");
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query + ", Indonesia"
        )}`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setFormData({ ...formData, lat, lng: lon });
        showNotification(
          "success",
          `Titik ditemukan: ${lat.toFixed(4)}, ${lon.toFixed(4)}`
        );
      } else {
        showNotification(
          "error",
          "Titik tidak ditemukan otomatis. Anda dapat memasukkan koordinat manual."
        );
      }
    } catch {
      showNotification("error", "Gagal menghubungi layanan geocoding");
    }
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(items, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cagar_budaya_backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeItems = useMemo(
    () => items.filter((b) => !b.archived),
    [items]
  );
  const archivedItems = useMemo(
    () => items.filter((b) => Boolean(b.archived)),
    [items]
  );

  const handleQuickFilterSelect = (filter: AdminQuickFilter) => {
    setShowArchived(false);
    setQuickFilter(filter);
    if (filter === "nasional") {
      setSelectedStatus("Nasional");
    } else if (filter === "all") {
      setSelectedStatus("Semua");
    }
  };

  const filtered = useMemo(() => {
    const baseList = showArchived ? archivedItems : activeItems;
    return baseList.filter((b) => {
      const matchStatus =
        selectedStatus === "Semua" || b.status === selectedStatus;

      const matchQuick =
        showArchived ||
        quickFilter === "all" ||
        (quickFilter === "nasional" && b.status === "Nasional") ||
        (quickFilter === "mapped" &&
          b.lat !== null &&
          b.lng !== null &&
          Number.isFinite(b.lat) &&
          Number.isFinite(b.lng)) ||
        (quickFilter === "photos" && Boolean(b.fotos && b.fotos.length > 0));

      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        b.nama.toLowerCase().includes(q) ||
        b.alamat.toLowerCase().includes(q) ||
        String(b.no).includes(q);

      return matchStatus && matchQuick && matchSearch;
    });
  }, [activeItems, archivedItems, showArchived, selectedStatus, quickFilter, search]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6">
        <div
          role="status"
          className="rounded-2xl border border-outline bg-surface px-6 py-4 text-xs font-mono text-ink-secondary shadow-xl"
        >
          Memverifikasi sesi admin...
        </div>
      </div>
    );
  }

  return (
    <AdminNavShell
      totalCount={activeItems.length}
      onCreateNew={handleOpenCreate}
      onOpenBigScreen={() => setBigScreenOpen(true)}
      onExportJSON={handleExportJSON}
      onLogout={handleLogout}
    >
      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-5 sm:py-6 pb-24 md:pb-8 space-y-5 flex-1">
        {/* Desktop Contextual Title */}
        <div className="hidden md:flex items-end justify-between gap-4 border-b border-outline pb-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-accent">
              Manajemen Arsip Digital
            </span>
            <h1 className="text-2xl font-serif font-bold text-ink">
              Inventaris Cagar Budaya GPIB
            </h1>
          </div>
          <span className="text-xs font-mono text-ink-secondary">
            Menampilkan {filtered.length} dari{" "}
            {showArchived ? archivedItems.length : activeItems.length} situs{" "}
            {showArchived ? "terarsip" : "aktif"}
          </span>
        </div>

        {notification && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-[80] p-4 rounded-xl border text-xs flex items-center justify-between gap-3 shadow-2xl backdrop-blur-md transition-all ${
              notification.type === "success"
                ? "bg-surface/95 border-status-city/60 text-status-city-strong"
                : "bg-surface/95 border-danger/60 text-danger"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {notification.type === "success" ? (
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-status-city" />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-danger" />
              )}
              <span className="font-medium leading-snug">
                {notification.message}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setNotification(null)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded-md hover:bg-surface-raised shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <AdminStatsGrid
          items={activeItems}
          activeFilter={showArchived ? "all" : quickFilter}
          onSelectFilter={handleQuickFilterSelect}
        />

        {/* Action Controls & List */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-lg">
              <div className="relative w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  aria-label="Cari inventaris berdasarkan nomor, nama, atau alamat"
                  placeholder="Cari nomor, nama jemaat, atau alamat..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-11 bg-surface border border-outline focus:border-accent rounded-xl pl-9 pr-8 py-2 text-xs text-ink focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-muted hover:text-ink cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <CustomSelect
                ariaLabel="Filter status penetapan"
                value={selectedStatus}
                onChange={(next) => {
                  setSelectedStatus(next);
                  setQuickFilter(next === "Nasional" ? "nasional" : "all");
                }}
                className="shrink-0 min-w-[138px]"
                menuAlign="right"
                options={[
                  { value: "Semua", label: "Semua Status" },
                  ...STATUS_LIST.map((st) => ({ value: st, label: st })),
                ]}
              />
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              <div className="inline-flex rounded-xl border border-outline bg-surface p-1">
                <button
                  type="button"
                  onClick={() => setShowArchived(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    !showArchived
                      ? "bg-accent/15 text-accent-strong font-semibold"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Aktif ({activeItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowArchived(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    showArchived
                      ? "bg-danger-surface/30 text-danger font-semibold"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Arsip ({archivedItems.length})
                </button>
              </div>

              <button
                type="button"
                onClick={handleOpenCreate}
                className="hidden md:flex min-h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-semibold hover:brightness-110 shadow-lg shadow-accent/20 items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Bangunan Baru</span>
              </button>
            </div>
          </div>

          {isLoading ? (
            <div
              role="status"
              className="rounded-xl border border-outline bg-surface p-8 text-center text-sm text-ink-secondary"
            >
              Memuat data inventaris...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-outline bg-surface p-6 text-center">
              <p className="text-sm text-ink-secondary">
                {showArchived
                  ? "Belum ada bangunan yang diarsipkan."
                  : "Tidak ada bangunan yang sesuai dengan pencarian atau filter."}
              </p>
              {!showArchived && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedStatus("Semua");
                    setQuickFilter("all");
                  }}
                  className="mt-3 rounded-lg border border-accent/40 px-3 py-2 text-xs text-accent-strong hover:bg-accent/10 cursor-pointer"
                >
                  Hapus pencarian dan filter
                </button>
              )}
            </div>
          ) : (
            <AdminBuildingList
              items={filtered}
              onSelect={handleOpenDetail}
              onEdit={handleOpenEdit}
              onArchive={(b) => {
                setActiveItem(b);
                setDeleteModalOpen(true);
              }}
              onRestore={handleRestoreItem}
            />
          )}
        </div>
      </main>

      {detailModalOpen && activeItem && (
        <AdminBuildingDetailModal
          key={activeItem.id}
          item={activeItem}
          onClose={() => setDetailModalOpen(false)}
          onEdit={handleOpenEdit}
          onArchive={(b) => {
            setActiveItem(b);
            setDetailModalOpen(false);
            setDeleteModalOpen(true);
          }}
          onRestore={handleRestoreItem}
        />
      )}

      {editModalOpen && (
        <AdminBuildingFormModal
          isNew={isNew}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          formData={formData}
          onFormDataChange={setFormData}
          isSaving={isSaving}
          uploadingFoto={uploadingFoto}
          newFotoCaption={newFotoCaption}
          onNewFotoCaptionChange={setNewFotoCaption}
          newFotoUrl={newFotoUrl}
          onNewFotoUrlChange={setNewFotoUrl}
          onFileUpload={handleFileUpload}
          onGeocode={handleGeocode}
          onNotify={showNotification}
          onClose={() => setEditModalOpen(false)}
          onSubmit={handleSaveForm}
        />
      )}

      {deleteModalOpen && activeItem && (
        <AdminDeleteModal
          item={activeItem}
          onCancel={() => setDeleteModalOpen(false)}
          onConfirm={handleConfirmArchive}
        />
      )}

      {bigScreenOpen && (
        <BigScreenPresentation
          items={activeItems}
          onClose={() => setBigScreenOpen(false)}
          onEditItem={handleOpenEdit}
        />
      )}
    </AdminNavShell>
  );
}
