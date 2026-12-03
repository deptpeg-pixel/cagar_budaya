"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  LogOut,
  Plus,
  Search,
  Download,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import BigScreenPresentation from "@/components/admin/BigScreenPresentation";
import AdminStatsGrid from "@/components/admin/AdminStatsGrid";
import AdminBuildingList from "@/components/admin/AdminBuildingList";
import AdminBuildingFormModal, {
  AdminFormTab,
} from "@/components/admin/AdminBuildingFormModal";
import AdminDeleteModal from "@/components/admin/AdminDeleteModal";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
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
import { extractFoundedYear, STATUS_LIST } from "@/lib/heritage-helpers";
import { typography } from "@/lib/design-tokens/typography";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [items, setItems] = useState<CagarBudayaItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("Semua");
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modal states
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
      const data = await fetchAllBangunan();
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

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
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
      ket: "",
      alamat: "",
      narasi: "",
      lat: null,
      lng: null,
      fotos: [],
      mainIdx: 0,
      fit: "contain",
    };
    setActiveItem(newItem);
    setFormData(newItem);
    setIsNew(true);
    setActiveTab("info");
    setEditModalOpen(true);
  };

  const handleOpenEdit = (item: CagarBudayaItem) => {
    setActiveItem(item);
    setFormData({ ...item });
    setIsNew(false);
    setActiveTab("info");
    setEditModalOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama) {
      showNotification("error", "Nama bangunan wajib diisi");
      return;
    }

    const itemToSave: CagarBudayaItem = {
      id: formData.id || "b" + (formData.no || 1),
      no: Number(formData.no) || 1,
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
      ket: formData.ket || "",
      alamat: formData.alamat || "",
      narasi: formData.narasi || "",
      lat: formData.lat != null ? Number(formData.lat) : null,
      lng: formData.lng != null ? Number(formData.lng) : null,
      fotos: formData.fotos || [],
      mainIdx: formData.mainIdx || 0,
      fit: formData.fit || "contain",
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
  };

  const handleConfirmDelete = async () => {
    if (!activeItem) return;
    const res = await deleteBangunanItem(activeItem.id);
    if (res.success) {
      showNotification("success", "Bangunan berhasil dihapus");
      setDeleteModalOpen(false);
      loadData();
    } else {
      showNotification("error", res.error || "Gagal menghapus");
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

  const filtered = useMemo(() => {
    return items.filter((b) => {
      const matchStatus =
        selectedStatus === "Semua" || b.status === selectedStatus;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        b.nama.toLowerCase().includes(q) ||
        b.alamat.toLowerCase().includes(q) ||
        String(b.no).includes(q);
      return matchStatus && matchSearch;
    });
  }, [items, selectedStatus, search]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col font-sans">
      {/* Admin Top Navigation */}
      <header className="border-b border-outline bg-surface/90 backdrop-blur-md px-3 sm:px-6 py-3 sm:py-3.5 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0 flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="shrink-0 p-2 rounded-lg bg-surface-raised hover:bg-surface-raised text-ink-secondary hover:text-accent-strong border border-outline transition-colors"
              title="Kembali ke Situs Publik"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-accent/20 border border-accent/50 flex items-center justify-center text-accent-strong">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xs sm:text-sm font-semibold text-ink flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span>Panel Kelola Cagar Budaya</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-accent/20 text-accent-strong border border-accent/30">
                    ADMIN
                  </span>
                </h1>
                <p
                  className={`${typography.styles.eyebrow} text-status-city flex items-center gap-1`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-status-city animate-pulse" />
                  <span>Supabase Cloud &amp; Storage Aktif</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <ThemeSwitcher />

            <button
              type="button"
              onClick={() => setBigScreenOpen(true)}
              aria-label="Buka presentasi layar lebar"
              className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-xl bg-gradient-to-r from-accent via-accent-strong to-accent text-accent-contrast text-xs font-bold shadow-lg shadow-accent/25 hover:brightness-110 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Buka Mode Presentasi Layar Lebar (Big Screen Showcase)"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-contrast" />
              <span className="hidden sm:inline">⛶ Layar Lebar (Big Screen)</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              aria-label="Unduh cadangan JSON"
              className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg border border-outline bg-surface hover:border-accent text-xs font-mono text-ink-secondary hover:text-accent-strong flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Unduh Cadangan Seluruh Data sebagai JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cadangan JSON</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg border border-danger/50 bg-danger-surface/20 hover:bg-danger-surface/40 text-xs font-mono text-danger flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 flex-1">
        {notification && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center gap-3 transition-all ${
              notification.type === "success"
                ? "bg-status-city/15 border-status-city/40 text-status-city-strong"
                : "bg-danger/20 border-danger/40 text-danger"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="font-medium">{notification.message}</span>
          </div>
        )}

        <AdminStatsGrid items={items} />

        {/* Action Controls & List */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  aria-label="Cari inventaris berdasarkan nomor, nama, atau alamat"
                  placeholder="Cari nomor, nama jemaat, atau alamat..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full min-h-11 bg-surface border border-outline focus:border-accent rounded-xl pl-9 pr-3 py-2 text-xs text-ink focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter status penetapan"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="min-h-11 bg-surface border border-outline text-xs text-ink rounded-xl px-3 py-2 focus:outline-none cursor-pointer"
              >
                <option value="Semua">Semua Status</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="min-h-11 px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-semibold hover:brightness-110 shadow-lg shadow-accent/20 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Bangunan Baru</span>
            </button>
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
                Tidak ada bangunan yang sesuai dengan pencarian atau filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedStatus("Semua");
                }}
                className="mt-3 rounded-lg border border-accent/40 px-3 py-2 text-xs text-accent-strong hover:bg-accent/10 cursor-pointer"
              >
                Hapus pencarian dan filter
              </button>
            </div>
          ) : (
            <AdminBuildingList
              items={filtered}
              onEdit={handleOpenEdit}
              onDelete={(b) => {
                setActiveItem(b);
                setDeleteModalOpen(true);
              }}
            />
          )}
        </div>
      </main>

      {editModalOpen && (
        <AdminBuildingFormModal
          isNew={isNew}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          formData={formData}
          onFormDataChange={setFormData}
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
          onConfirm={handleConfirmDelete}
        />
      )}

      {bigScreenOpen && (
        <BigScreenPresentation
          items={items}
          onClose={() => setBigScreenOpen(false)}
          onEditItem={handleOpenEdit}
        />
      )}
    </div>
  );
}
