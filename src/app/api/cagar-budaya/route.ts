import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin, requireAdmin } from "@/lib/supabase/server";
import {
  getServerBangunanList,
  readCloudStorageDB,
  writeCloudStorageDB,
} from "@/lib/supabase/cagar-budaya-server";
import { INITIAL_CAGAR_BUDAYA } from "@/data/initialData";
import { resolveSkStatus } from "@/lib/heritage-helpers";
import { CagarBudayaItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const includeArchivedParam =
    req.nextUrl.searchParams.get("includeArchived") === "1";

  let includeArchived = false;
  let maskPrivateSk = true;
  if (includeArchivedParam) {
    const authError = await requireAdmin(req);
    if (authError) return authError;
    includeArchived = true;
    maskPrivateSk = false;
  }

  const result = await getServerBangunanList({ includeArchived, maskPrivateSk });
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const item = (await req.json()) as CagarBudayaItem;
    if (!item || !item.id || !item.nama) {
      return NextResponse.json(
        { success: false, error: "ID dan nama bangunan wajib diisi" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    let savedToPostgres = false;
    let postgresError: string | null = null;
    const now = new Date().toISOString();

    // 1. Try saving to PostgreSQL tables if they exist
    if (supabase) {
      const basePayload = {
        id: item.id,
        no: item.no,
        nama: item.nama,
        didirikan: item.didirikan,
        tahun_didirikan: item.tahunDidirikan,
        era_arsitektur: item.eraArsitektur || null,
        status: item.status,
        sk: item.sk,
        tgl_sk: item.tglSK,
        ket: item.ket,
        alamat: item.alamat,
        narasi: item.narasi,
        lat: item.lat,
        lng: item.lng,
        fit: item.fit || "cover",
        main_idx: item.mainIdx || 0,
        updated_at: now,
      };

      let { error: upsertErr } = await supabase
        .from("bangunan_cagar_budaya")
        .upsert({
          ...basePayload,
          sk_status: item.skStatus || resolveSkStatus(item),
          show_sk_public: Boolean(item.showSkPublic),
          archived: Boolean(item.archived),
          archived_at: item.archived ? item.archivedAt || now : null,
        });

      // Fallback if Postgres table hasn't added optional columns yet
      if (
        upsertErr &&
        /archived|sk_status|show_sk_public/i.test(upsertErr.message)
      ) {
        const retry = await supabase
          .from("bangunan_cagar_budaya")
          .upsert(basePayload);
        upsertErr = retry.error;
      }

      if (!upsertErr) {
        savedToPostgres = true;
        // Sync photos in bangunan_fotos table
        await supabase
          .from("bangunan_fotos")
          .delete()
          .eq("bangunan_id", item.id);

        if (item.fotos && item.fotos.length > 0) {
          const fotoRows = item.fotos.map((f, idx) => ({
            bangunan_id: item.id,
            src: f.src,
            cap: f.cap || "",
            is_main: idx === (item.mainIdx || 0),
            urutan: idx,
          }));
          await supabase.from("bangunan_fotos").insert(fotoRows);
        }
      } else {
        postgresError = upsertErr.message;
        console.error("Postgres upsert error:", upsertErr);
      }
    }

    // 2. Always persist to Supabase Cloud Storage JSON DB as well
    const currentList = (await readCloudStorageDB()) || [...INITIAL_CAGAR_BUDAYA];
    const idx = currentList.findIndex((b) => b.id === item.id);
    if (idx >= 0) {
      currentList[idx] = { ...item, updatedAt: now };
    } else {
      currentList.push({ ...item, createdAt: now });
    }
    const savedToStorage = await writeCloudStorageDB(currentList);

    if (postgresError && !/relation .* does not exist/i.test(postgresError)) {
      return NextResponse.json(
        { success: false, error: `Gagal menyimpan ke database: ${postgresError}` },
        { status: 500 }
      );
    }

    if (!savedToPostgres && !savedToStorage) {
      return NextResponse.json(
        { success: false, error: "Gagal menyimpan ke Supabase Cloud" },
        { status: 500 }
      );
    }

    revalidatePath("/");

    return NextResponse.json({
      success: true,
      storage: savedToPostgres ? "postgres+storage" : "supabase-storage",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Parameter id diperlukan" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error: archiveErr } = await supabase
        .from("bangunan_cagar_budaya")
        .update({
          archived: true,
          archived_at: now,
          updated_at: now,
        })
        .eq("id", id);

      if (archiveErr && !/relation .* does not exist/i.test(archiveErr.message)) {
        return NextResponse.json(
          {
            success: false,
            error: /archived/i.test(archiveErr.message)
              ? "Kolom arsip (archived) belum ditambahkan pada tabel Supabase."
              : `Gagal mengarsipkan di database: ${archiveErr.message}`,
          },
          { status: 500 }
        );
      }
    }

    const currentList = (await readCloudStorageDB()) || [...INITIAL_CAGAR_BUDAYA];
    const archivedList = currentList.map((b) =>
      b.id === id ? { ...b, archived: true, archivedAt: now, updatedAt: now } : b
    );
    await writeCloudStorageDB(archivedList);
    revalidatePath("/");

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Gagal menghapus";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  try {
    const supabase = getSupabaseAdmin();
    let postgresSeeded = false;

    if (supabase) {
      const payload = INITIAL_CAGAR_BUDAYA.map((b) => ({
        id: b.id,
        no: b.no,
        nama: b.nama,
        didirikan: b.didirikan,
        tahun_didirikan: b.tahunDidirikan,
        status: b.status,
        sk: b.sk,
        tgl_sk: b.tglSK,
        ket: b.ket,
        alamat: b.alamat,
        narasi: b.narasi,
        lat: b.lat,
        lng: b.lng,
        fit: b.fit || "cover",
        main_idx: b.mainIdx || 0,
      }));

      const { error } = await supabase
        .from("bangunan_cagar_budaya")
        .upsert(payload, { onConflict: "id" });

      if (!error) {
        postgresSeeded = true;
      }
    }

    const storageSeeded = await writeCloudStorageDB(INITIAL_CAGAR_BUDAYA);
    revalidatePath("/");

    return NextResponse.json({
      success: postgresSeeded || storageSeeded,
      count: INITIAL_CAGAR_BUDAYA.length,
      postgresSeeded,
      storageSeeded,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Gagal sinkronisasi";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

