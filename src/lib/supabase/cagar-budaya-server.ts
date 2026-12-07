import { INITIAL_CAGAR_BUDAYA } from "@/data/initialData";
import { resolveSkStatus } from "@/lib/heritage-helpers";
import { CagarBudayaItem, FotoBangunan, SkStatus } from "@/lib/types";
import {
  CLOUD_DB_PATH,
  ensureMediaBucket,
  getSupabaseAdmin,
  MEDIA_BUCKET,
} from "@/lib/supabase/server";

export type DataSourceKind =
  | "postgres"
  | "supabase-storage"
  | "supabase-storage-seeded"
  | "initial";

export function mergeWithFallbackPhotos(
  items: CagarBudayaItem[]
): CagarBudayaItem[] {
  return items.map((item) => {
    const fallback = INITIAL_CAGAR_BUDAYA.find(
      (f) => f.id === item.id || f.no === item.no
    );
    const validFotos = (item.fotos || []).filter(
      (f) => f.src && !f.src.includes("upload.wikimedia.org")
    );
    return {
      ...fallback,
      ...item,
      fotos: validFotos.length > 0 ? validFotos : fallback?.fotos || [],
    };
  });
}

export async function readCloudStorageDB(): Promise<CagarBudayaItem[] | null> {
  const supabase = await ensureMediaBucket();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .download(CLOUD_DB_PATH);

    if (error || !data) return null;

    const text = await data.text();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return mergeWithFallbackPhotos(parsed);
    }
  } catch {
    // Ignore if cloud storage JSON does not exist yet
  }
  return null;
}

export async function writeCloudStorageDB(
  items: CagarBudayaItem[]
): Promise<boolean> {
  const supabase = await ensureMediaBucket();
  if (!supabase) return false;

  try {
    const sorted = [...items].sort((a, b) => a.no - b.no);
    const jsonBuffer = Buffer.from(JSON.stringify(sorted, null, 2), "utf-8");

    const { error } = await supabase.storage
      .from(MEDIA_BUCKET)
      .upload(CLOUD_DB_PATH, jsonBuffer, {
        contentType: "application/json",
        cacheControl: "0",
        upsert: true,
      });

    return !error;
  } catch (err) {
    console.error("writeCloudStorageDB error:", err);
    return false;
  }
}

/**
 * Loads the authoritative list of heritage buildings on the server:
 * 1. PostgreSQL (`bangunan_cagar_budaya` + `bangunan_fotos`)
 * 2. Supabase Cloud Storage JSON fallback
 * 3. Initial bundled dataset (seeding cloud storage on first run)
 */
export async function getServerBangunanList(options?: {
  includeArchived?: boolean;
  maskPrivateSk?: boolean;
}): Promise<{
  source: DataSourceKind;
  items: CagarBudayaItem[];
}> {
  const includeArchived = Boolean(options?.includeArchived);
  const maskPrivateSk = options?.maskPrivateSk ?? true;

  const prepareItems = (list: CagarBudayaItem[]) =>
    list
      .filter((item) => includeArchived || !item.archived)
      .map((item) => {
        const resolvedStatus = resolveSkStatus(item);
        const showSkPublic = Boolean(item.showSkPublic);
        if (maskPrivateSk && !showSkPublic) {
          return {
            ...item,
            skStatus: resolvedStatus,
            showSkPublic: false,
            sk: "",
            tglSK: "",
          };
        }
        return {
          ...item,
          skStatus: resolvedStatus,
          showSkPublic,
        };
      });

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      source: "initial",
      items: prepareItems(INITIAL_CAGAR_BUDAYA),
    };
  }

  try {
    const { data: bData, error: bError } = await supabase
      .from("bangunan_cagar_budaya")
      .select("*")
      .order("no", { ascending: true });

    if (!bError && bData && bData.length > 0) {
      const { data: fData } = await supabase
        .from("bangunan_fotos")
        .select("*")
        .order("urutan", { ascending: true });

      const fotosMap: Record<string, FotoBangunan[]> = {};
      (fData || []).forEach((f) => {
        if (!fotosMap[f.bangunan_id]) fotosMap[f.bangunan_id] = [];
        fotosMap[f.bangunan_id].push({
          id: f.id,
          src: f.src,
          cap: f.cap || "",
          isMain: f.is_main || false,
        });
      });

      const items = mergeWithFallbackPhotos(
        bData.map((b) => ({
          id: b.id,
          no: b.no,
          nama: b.nama,
          didirikan: b.didirikan || "",
          tahunDidirikan: b.tahun_didirikan,
          eraArsitektur: b.era_arsitektur || null,
          status: b.status,
          sk: b.sk || "",
          tglSK: b.tgl_sk || "",
          skStatus: (b.sk_status as SkStatus) || undefined,
          showSkPublic: Boolean(b.show_sk_public),
          ket: b.ket || "",
          alamat: b.alamat || "",
          narasi: b.narasi || "",
          lat: b.lat,
          lng: b.lng,
          fotos: fotosMap[b.id] || [],
          mainIdx: b.main_idx || 0,
          fit: (b.fit as "contain" | "cover") || "cover",
          archived: Boolean(b.archived),
          archivedAt: b.archived_at || null,
          createdAt: b.created_at,
          updatedAt: b.updated_at,
        }))
      );

      return { source: "postgres", items: prepareItems(items) };
    }
  } catch {
    // Fall through to Supabase Cloud Storage JSON DB
  }

  const cloudItems = await readCloudStorageDB();
  if (cloudItems && cloudItems.length > 0) {
    return { source: "supabase-storage", items: prepareItems(cloudItems) };
  }

  await writeCloudStorageDB(INITIAL_CAGAR_BUDAYA);
  return {
    source: "supabase-storage-seeded",
    items: prepareItems(INITIAL_CAGAR_BUDAYA),
  };
}

