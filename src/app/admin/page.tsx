"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ShieldCheck, 
  LogOut, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Upload, 
  MapPin, 
  Download, 
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  X,
  Image as ImageIcon,
  BookOpen,
  Sparkles
} from "lucide-react";
import BigScreenPresentation from "@/components/admin/BigScreenPresentation";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import {
  CagarBudayaItem,
  CagarBudayaStatus,
  EraArsitektur,
  FotoBangunan,
} from "@/lib/types";
import { 
  fetchAllBangunan, 
  saveBangunanItem, 
  deleteBangunanItem, 
  uploadBangunanFoto,
  uploadBangunanMediaBatch 
} from "@/lib/supabase/service";
import { INITIAL_CAGAR_BUDAYA } from "@/data/initialData";
import { getStatusBadgeClass, padNumber } from "@/lib/utils";
import { extractFoundedYear } from "@/lib/heritage-helpers";
import { typography } from "@/lib/design-tokens/typography";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

const STATUS_LIST: CagarBudayaStatus[] = ["Nasional", "Provinsi", "Kota", "Kabupaten"];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [items, setItems] = useState<CagarBudayaItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("Semua");
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bigScreenOpen, setBigScreenOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<CagarBudayaItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Form tab: 'info' | 'narasi' | 'location' | 'photos'
  const [activeTab, setActiveTab] = useState<"info" | "narasi" | "location" | "photos">("info");

  // Edit form state
  const [formData, setFormData] = useState<Partial<CagarBudayaItem>>({});
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [newFotoCaption, setNewFotoCaption] = useState("");
  const [newFotoUrl, setNewFotoUrl] = useState("");

  // Check auth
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
  }, [router]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAllBangunan();
      setItems(data);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setIsLoading(false);
    }
  };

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

  // Open Create Modal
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

  // Open Edit Modal
  const handleOpenEdit = (item: CagarBudayaItem) => {
    setActiveItem(item);
    setFormData(JSON.parse(JSON.stringify(item)));
    setIsNew(false);
    setActiveTab("info");
    setEditModalOpen(true);
  };

  // Save changes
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
      showNotification("success", isNew ? "Bangunan berhasil ditambahkan!" : "Data bangunan berhasil diperbarui!");
      setEditModalOpen(false);
      loadData();
    } else {
      showNotification("error", res.error || "Gagal menyimpan data");
    }
  };

  // Delete Item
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

  // Photo/Media Upload Handler (Supports Multi-Image and Video)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0 || !formData.id) return;

    const files = Array.from(fileList);
    // Validasi ukuran di sisi client sebelum kirim
    for (const f of files) {
      const isVideo = f.type.startsWith("video/") || /\.(mp4|webm|mov|mkv)$/i.test(f.name);
      const isImage = f.type.startsWith("image/") || /\.(jpg|jpeg|png|webp|avif|svg|gif)$/i.test(f.name);
      if (isImage && f.size > 8 * 1024 * 1024) {
        showNotification("error", `Gambar "${f.name}" melebihi batas 8 MB (${(f.size / (1024*1024)).toFixed(1)} MB)`);
        e.target.value = "";
        return;
      }
      if (isVideo && f.size > 50 * 1024 * 1024) {
        showNotification("error", `Video "${f.name}" melebihi batas 50 MB (${(f.size / (1024*1024)).toFixed(1)} MB)`);
        e.target.value = "";
        return;
      }
    }

    setUploadingFoto(true);
    try {
      const res = await uploadBangunanMediaBatch(formData.id, files, newFotoCaption);
      if (res.success && res.fotos && res.fotos.length > 0) {
        const currentFotos = formData.fotos || [];
        const updatedFotos = [...currentFotos, ...res.fotos];
        setFormData({ ...formData, fotos: updatedFotos });
        setNewFotoCaption("");
        showNotification("success", `Berhasil mengunggah ${res.fotos.length} media ke Supabase Storage!`);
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

  // Geocode Nominatim
  const handleGeocode = async () => {
    const query = formData.alamat || formData.nama;
    if (!query) {
      showNotification("error", "Isi alamat atau nama gedung terlebih dahulu untuk mencari titik");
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
        showNotification("success", `Titik ditemukan: ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
      } else {
        showNotification("error", "Titik tidak ditemukan otomatis. Anda dapat memasukkan koordinat manual.");
      }
    } catch (e) {
      showNotification("error", "Gagal menghubungi layanan geocoding");
    }
  };

  // Export JSON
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

  // Filtered Items
  const filtered = useMemo(() => {
    return items.filter((b) => {
      const matchStatus = selectedStatus === "Semua" || b.status === selectedStatus;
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
                <p className={`${typography.styles.eyebrow} text-status-city flex items-center gap-1`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-status-city animate-pulse" />
                  <span>Supabase Cloud & Storage Aktif</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <ThemeSwitcher />

            <button
              onClick={() => setBigScreenOpen(true)}
              aria-label="Buka presentasi layar lebar"
              className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-xl bg-gradient-to-r from-accent via-accent-strong to-accent text-accent-contrast text-xs font-bold shadow-lg shadow-accent/25 hover:brightness-110 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Buka Mode Presentasi Layar Lebar (Big Screen Showcase)"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-contrast" />
              <span className="hidden sm:inline">⛶ Layar Lebar (Big Screen)</span>
            </button>

            <button
              onClick={handleExportJSON}
              aria-label="Unduh cadangan JSON"
              className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg border border-outline bg-surface hover:border-accent text-xs font-mono text-ink-secondary hover:text-accent-strong flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Unduh Cadangan Seluruh Data sebagai JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cadangan JSON</span>
            </button>

            <button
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
        {/* Toast Notification */}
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

        {/* Top Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
            <div className="text-[10px] font-mono text-ink-muted uppercase">Total Terdata</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-accent-strong">{items.length}</span>
              <span className="text-[11px] sm:text-xs text-ink-secondary">Bangunan</span>
            </div>
          </div>
          <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
            <div className="text-[10px] font-mono text-ink-muted uppercase">Status Nasional</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-accent">
                {items.filter((b) => b.status === "Nasional").length}
              </span>
              <span className="text-[11px] sm:text-xs text-ink-secondary">Bangunan</span>
            </div>
          </div>
          <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
            <div className="text-[10px] font-mono text-ink-muted uppercase">Titik Peta Terdaftar</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-status-provincial">
                {items.filter(
                  (b) =>
                    b.lat !== null &&
                    b.lng !== null &&
                    Number.isFinite(b.lat) &&
                    Number.isFinite(b.lng)
                ).length}
              </span>
              <span className="text-[11px] sm:text-xs text-ink-secondary">Titik</span>
            </div>
          </div>
          <div className="p-3 sm:p-4 rounded-xl border border-outline bg-surface">
            <div className="text-[10px] font-mono text-ink-muted uppercase">Bangunan Berfoto</div>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-bold text-status-city">
                {items.filter((b) => b.fotos && b.fotos.length > 0).length}
              </span>
              <span className="text-[11px] sm:text-xs text-ink-secondary">Bangunan</span>
            </div>
          </div>
        </div>

        {/* Action Controls & Table */}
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

              {/* Status filter dropdown */}
              <select
                aria-label="Filter status penetapan"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="min-h-11 bg-surface border border-outline text-xs text-ink rounded-xl px-3 py-2 focus:outline-none cursor-pointer"
              >
                <option value="Semua">Semua Status</option>
                {STATUS_LIST.map((st) => (
                  <option key={st} value={st}>{st}</option>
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
            <div role="status" className="rounded-xl border border-outline bg-surface p-8 text-center text-sm text-ink-secondary">
              Memuat data inventaris...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-outline bg-surface p-6 text-center">
              <p className="text-sm text-ink-secondary">Tidak ada bangunan yang sesuai dengan pencarian atau filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedStatus("Semua");
                }}
                className="mt-3 rounded-lg border border-accent/40 px-3 py-2 text-xs text-accent-strong hover:bg-accent/10"
              >
                Hapus pencarian dan filter
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {filtered.map((b) => (
                  <article
                    key={b.id}
                    className="rounded-xl border border-outline bg-surface p-4 shadow-lg"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-accent/10 font-mono text-sm font-bold text-accent-strong">
                        {padNumber(b.no)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="min-w-0 flex-1 font-semibold text-ink">
                            {b.nama}
                          </h2>
                          <span
                            className={`shrink-0 rounded border px-2 py-0.5 text-[10px] font-mono ${getStatusBadgeClass(
                              b.status
                            )}`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {b.alamat || "Alamat belum tercatat"}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-outline pt-3">
                      <div className="min-w-0">
                        <dt className="text-[10px] font-mono uppercase text-ink-muted">Didirikan</dt>
                        <dd className="mt-0.5 truncate text-xs text-ink-secondary">{b.didirikan || "—"}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[10px] font-mono uppercase text-ink-muted">Koordinat</dt>
                        <dd className="mt-0.5 truncate font-mono text-xs text-ink-secondary">
                          {b.lat !== null && b.lng !== null && Number.isFinite(b.lat) && Number.isFinite(b.lng)
                            ? `${b.lat.toFixed(3)}, ${b.lng.toFixed(3)}`
                            : "Belum disetel"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-mono uppercase text-ink-muted">Media</dt>
                        <dd className="mt-0.5 text-xs text-ink-secondary">{b.fotos?.length || 0} foto/video</dd>
                      </div>
                    </dl>

                    <div className="mt-4 flex gap-2 border-t border-outline pt-3">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(b)}
                        aria-label={`Edit ${b.nama}`}
                        className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-raised text-xs font-medium text-ink-secondary hover:bg-accent hover:text-accent-contrast"
                      >
                        <Edit className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveItem(b);
                          setDeleteModalOpen(true);
                        }}
                        aria-label={`Hapus ${b.nama}`}
                        className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-surface-raised text-xs font-medium text-ink-secondary hover:bg-danger hover:text-ink"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden w-full overflow-x-auto rounded-xl border border-outline bg-surface shadow-xl md:block">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-surface text-accent-strong border-b border-outline font-mono text-[11px]">
                <tr>
                  <th className="py-3 px-3 w-12 text-center">No</th>
                  <th className="py-3 px-3">Nama Bangunan / Jemaat</th>
                  <th className="py-3 px-3">Didirikan</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Alamat</th>
                  <th className="py-3 px-3">Koordinat</th>
                  <th className="py-3 px-3 text-center">Foto</th>
                  <th className="py-3 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-raised transition-colors">
                    <td className="py-3 px-3 font-mono text-center text-accent font-bold">
                      {padNumber(b.no)}
                    </td>
                    <td className="py-3 px-3 font-medium text-ink">
                      {b.nama}
                    </td>
                    <td className="py-3 px-3 text-ink-secondary font-mono text-[11px]">
                      {b.didirikan || "—"}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono border ${getStatusBadgeClass(
                          b.status
                        )}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-ink-secondary max-w-xs truncate text-[11px]">
                      {b.alamat || "—"}
                    </td>
                    <td className="py-3 px-3 font-mono text-[10px]">
                      {b.lat !== null && b.lng !== null && Number.isFinite(b.lat) && Number.isFinite(b.lng) ? (
                        <span className="text-status-city">
                          {b.lat.toFixed(3)}, {b.lng.toFixed(3)}
                        </span>
                      ) : (
                        <span className="text-ink-muted">Belum disetel</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center font-mono text-[11px]">
                      {b.fotos && b.fotos.length > 0 ? (
                        <span className="text-accent-strong font-semibold">{b.fotos.length} foto</span>
                      ) : (
                        <span className="text-ink-muted">0</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(b)}
                          className="p-1.5 rounded-lg bg-surface-raised hover:bg-accent hover:text-accent-contrast text-ink-secondary transition-colors cursor-pointer"
                          title="Edit Bangunan & Foto"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setActiveItem(b);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg bg-surface-raised hover:bg-danger text-ink-secondary hover:text-ink transition-colors cursor-pointer"
                          title="Hapus Bangunan"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            </>
          )}
        </div>
      </main>

      {/* ================= EDIT / CREATE MODAL ================= */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-3xl bg-surface border border-outline rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-outline flex items-center justify-between bg-surface">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-accent">
                  {isNew ? "Tambah Cagar Budaya" : `Edit Inventaris #${padNumber(formData.no || 0)}`}
                </span>
                <h2 className="text-lg font-serif font-bold text-ink">
                  {isNew ? "Form Pendaftaran Bangunan Baru" : formData.nama}
                </h2>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-lg bg-surface-raised text-ink-secondary hover:text-ink transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="px-5 border-b border-outline bg-surface flex items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab("info")}
                className={`py-3 border-b-2 transition-all cursor-pointer ${
                  activeTab === "info"
                    ? "border-accent text-accent-strong font-semibold"
                    : "border-transparent text-ink-muted hover:text-ink-secondary"
                }`}
              >
                1. Data Pokok
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("narasi")}
                className={`py-3 border-b-2 transition-all cursor-pointer ${
                  activeTab === "narasi"
                    ? "border-accent text-accent-strong font-semibold"
                    : "border-transparent text-ink-muted hover:text-ink-secondary"
                }`}
              >
                2. Narasi Sejarah
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("location")}
                className={`py-3 border-b-2 transition-all cursor-pointer ${
                  activeTab === "location"
                    ? "border-accent text-accent-strong font-semibold"
                    : "border-transparent text-ink-muted hover:text-ink-secondary"
                }`}
              >
                3. Lokasi & Peta
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("photos")}
                className={`py-3 border-b-2 transition-all cursor-pointer ${
                  activeTab === "photos"
                    ? "border-accent text-accent-strong font-semibold"
                    : "border-transparent text-ink-muted hover:text-ink-secondary"
                }`}
              >
                4. Galeri Foto ({formData.fotos?.length || 0})
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveForm} className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Tab 1: Info */}
              {activeTab === "info" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-ink-secondary uppercase">No. Urut</label>
                      <input
                        type="number"
                        required
                        value={formData.no || ""}
                        onChange={(e) => setFormData({ ...formData, no: parseInt(e.target.value) || 0 })}
                        className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-[11px] font-mono text-ink-secondary uppercase">Nama Jemaat / Gereja</label>
                      <input
                        type="text"
                        required
                        value={formData.nama || ""}
                        onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                        placeholder="Contoh: GPIB Immanuel, Jakarta"
                        className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-ink-secondary uppercase">Status Penetapan</label>
                      <select
                        value={formData.status || "Nasional"}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent cursor-pointer"
                      >
                        {STATUS_LIST.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-ink-secondary uppercase">Dibangun / Didirikan (Teks)</label>
                      <input
                        type="text"
                        value={formData.didirikan || ""}
                        onChange={(e) => {
                          const nextDidirikan = e.target.value;
                          const parsedYear = extractFoundedYear(nextDidirikan);
                          setFormData({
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
                          setFormData({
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
                      <select
                        value={formData.eraArsitektur || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            eraArsitektur: (e.target.value as EraArsitektur) || null,
                          })
                        }
                        className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent cursor-pointer"
                      >
                        <option value="">Otomatis mengikuti Tahun Pendirian</option>
                        <option value="17">Abad XVII · Era Barok & Portugis (&lt; 1700)</option>
                        <option value="18">Abad XVIII · Era Kubah Oktagonal (1700–1799)</option>
                        <option value="19">Abad XIX · Era Klasikisme & Neo-Gotik (1800–1899)</option>
                        <option value="20">Abad XX+ · Era Art Deco & Modern Tropis (1900+)</option>
                      </select>
                      <p className="text-[10px] text-ink-muted mt-1">
                        Pilih manual jika gaya arsitektur berbeda dari tahun berdirinya.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-mono text-ink-secondary uppercase">Surat Keputusan (SK)</label>
                      <input
                        type="text"
                        value={formData.sk || ""}
                        onChange={(e) => setFormData({ ...formData, sk: e.target.value })}
                        placeholder="Contoh: Kepmendikbud No:184/M/2017"
                        className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-ink-secondary uppercase">Tanggal SK</label>
                      <input
                        type="text"
                        value={formData.tglSK || ""}
                        onChange={(e) => setFormData({ ...formData, tglSK: e.target.value })}
                        placeholder="Contoh: 24 September 2018"
                        className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-ink-secondary uppercase">Keterangan Tambahan</label>
                    <input
                      type="text"
                      value={formData.ket || ""}
                      onChange={(e) => setFormData({ ...formData, ket: e.target.value })}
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
                      Narasi Sejarah Berdirinya & Arsitektur
                    </label>
                    <span className="text-[10px] text-ink-muted">
                      Ditampilkan di slide utama bangunan
                    </span>
                  </div>
                  <textarea
                    rows={8}
                    value={formData.narasi || ""}
                    onChange={(e) => setFormData({ ...formData, narasi: e.target.value })}
                    placeholder="Tuliskan latar belakang sejarah, arsitek perancang, gaya arsitektur, dan peranan penting gedung gereja ini..."
                    className="w-full bg-surface border border-outline focus:border-accent rounded-xl p-3 text-xs text-ink focus:outline-none leading-relaxed font-light"
                  />
                </div>
              )}

              {/* Tab 3: Location */}
              {activeTab === "location" && (
                <div className="space-y-4">
                  <div>
                    <label className="text-[11px] font-mono text-ink-secondary uppercase">Alamat Lengkap</label>
                    <input
                      type="text"
                      value={formData.alamat || ""}
                      onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                      placeholder="Jl. Medan Merdeka Timur No.10, Gambir, Jakarta Pusat"
                      className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div className="p-4 rounded-xl border border-outline bg-surface space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink">Titik Koordinat Geografis</span>
                      <button
                        type="button"
                        onClick={handleGeocode}
                        className="px-3 py-1.5 rounded-lg bg-accent/15 text-accent-strong border border-accent/30 hover:bg-accent/25 text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>⌖ Cari Titik Otomatis (Nominatim)</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-mono text-ink-muted uppercase">Latitude (Lintang)</label>
                        <input
                          type="number"
                          step="any"
                          value={formData.lat != null ? formData.lat : ""}
                          onChange={(e) => setFormData({ ...formData, lat: e.target.value ? parseFloat(e.target.value) : null })}
                          placeholder="-6.1753"
                          className="w-full mt-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink font-mono focus:outline-none focus:border-accent"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-ink-muted uppercase">Longitude (Bujur)</label>
                        <input
                          type="number"
                          step="any"
                          value={formData.lng != null ? formData.lng : ""}
                          onChange={(e) => setFormData({ ...formData, lng: e.target.value ? parseFloat(e.target.value) : null })}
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
                  {/* 1. Direct Cloud Upload Section */}
                  <div className="p-4 rounded-xl border border-dashed border-outline-strong bg-surface space-y-3">
                    <div className="text-xs font-semibold text-ink flex items-center justify-between gap-2">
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
                        onChange={(e) => setNewFotoCaption(e.target.value)}
                        className="flex-1 bg-surface border border-outline rounded-xl px-3 py-2 text-xs text-ink focus:outline-none focus:border-accent"
                      />
                      <label className="px-4 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-bold hover:brightness-110 flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingFoto ? "Mengunggah..." : "Pilih File Gambar / Video (Bisa Multi-Select)"}</span>
                        <input
                          type="file"
                          multiple
                          accept="image/*,video/*"
                          disabled={uploadingFoto}
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* 2. Optional Direct URL Input */}
                    <div className="pt-2 border-t border-outline flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="url"
                        placeholder="Atau tempel URL gambar/media eksternal (https://...)"
                        value={newFotoUrl}
                        onChange={(e) => setNewFotoUrl(e.target.value)}
                        className="flex-1 bg-surface border border-outline rounded-xl px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-accent"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newFotoUrl.trim()) return;
                          const currentFotos = formData.fotos || [];
                          setFormData({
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
                          setNewFotoUrl("");
                          setNewFotoCaption("");
                          showNotification("success", "URL gambar berhasil ditambahkan ke daftar!");
                        }}
                        className="px-3.5 py-1.5 rounded-xl border border-accent/50 bg-accent/15 hover:bg-accent/30 text-accent-strong text-xs font-semibold cursor-pointer transition-colors"
                      >
                        + Tambah URL
                      </button>
                    </div>

                    <p className="text-[10px] text-ink-muted">
                      Mendukung <strong>Multi-Upload</strong> foto & video sekaligus. Batas ukuran: <strong>Gambar maks. 8 MB</strong> (JPG, PNG, WEBP, AVIF, SVG) dan <strong>Video maks. 50 MB</strong> (MP4, WEBM, MOV). File otomatis disimpan di Supabase Cloud Storage.
                    </p>
                  </div>

                  {/* Existing Photos List */}
                  <div>
                    <h3 className="text-xs font-mono uppercase text-ink-secondary mb-2">
                      Daftar Foto & Media Terdaftar ({formData.fotos?.length || 0})
                    </h3>

                    {(!formData.fotos || formData.fotos.length === 0) ? (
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
                                <video src={foto.src} className="w-full h-full object-cover" />
                                <span className="absolute bottom-1 right-1 px-1 py-0.2 rounded bg-overlay/80 text-[8px] font-mono text-accent-strong">VIDEO</span>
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
                                  {fIdx === 0 ? "★ SAMPUL UTAMA" : isVideo ? `Video #${fIdx + 1}` : `Media #${fIdx + 1}`}
                                </span>
                                {fIdx > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = [...(formData.fotos || [])];
                                      const [picked] = list.splice(fIdx, 1);
                                      list.unshift(picked);
                                      setFormData({ ...formData, fotos: list, mainIdx: 0 });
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
                                  updated[fIdx] = { ...updated[fIdx], cap: e.target.value };
                                  setFormData({ ...formData, fotos: updated });
                                }}
                                className="w-full mt-1 bg-surface border border-outline rounded px-2 py-1 text-[11px] text-ink"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = formData.fotos?.filter((_, idx) => idx !== fIdx);
                                setFormData({ ...formData, fotos: updated });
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
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-outline bg-surface text-xs text-ink-secondary hover:text-ink cursor-pointer transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast text-xs font-semibold hover:brightness-110 shadow-lg cursor-pointer transition-all"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRM MODAL ================= */}
      {deleteModalOpen && activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/80 backdrop-blur-sm p-4">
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
              <strong className="text-ink font-semibold">#{padNumber(activeItem.no)} {activeItem.nama}</strong>?
              Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-outline bg-surface text-xs text-ink-secondary hover:text-ink cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-danger hover:brightness-110 text-ink text-xs font-semibold cursor-pointer transition-colors"
              >
                Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= BIG SCREEN SHOWCASE SUITE ================= */}
      {bigScreenOpen && (
        <BigScreenPresentation
          items={items}
          onClose={() => setBigScreenOpen(false)}
          onEditItem={(item) => {
            handleOpenEdit(item);
          }}
        />
      )}
    </div>
  );
}
