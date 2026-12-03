import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY || "";

export const MEDIA_BUCKET = "cagar-budaya-photos";
export const CLOUD_DB_PATH = "database/cagar_budaya_v1.json";

export function getSupabaseAdmin() {
  if (!supabaseUrl || !supabaseSecretKey) {
    return null;
  }
  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function requireAdmin(req: NextRequest) {
  const authorization = req.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : null;

  if (!supabaseUrl || !supabaseAnonKey || !token) {
    return NextResponse.json(
      { success: false, error: "Autentikasi administrator diperlukan" },
      { status: 401 }
    );
  }

  const authClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) {
    return NextResponse.json(
      { success: false, error: "Sesi administrator tidak valid" },
      { status: 401 }
    );
  }

  const appMetadata = data.user.app_metadata || {};
  const roles = Array.from(
    new Set([
      ...(Array.isArray(appMetadata.roles) ? appMetadata.roles : []),
      ...(typeof appMetadata.role === "string" ? [appMetadata.role] : []),
    ])
  );

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin =
    roles.includes("admin") ||
    roles.includes("administrator") ||
    adminEmails.includes((data.user.email || "").toLowerCase());

  if (!isAdmin) {
    return NextResponse.json(
      { success: false, error: "Akun tidak memiliki izin administrator" },
      { status: 403 }
    );
  }

  return null;
}

export async function ensureMediaBucket() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    const exists = (buckets || []).some((b) => b.name === MEDIA_BUCKET);
    if (!exists) {
      await supabase.storage.createBucket(MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: 52428800, // 50 MB (menampung video & gambar)
      });
    } else {
      // Pastikan bucket update ke 50 MB
      await supabase.storage.updateBucket(MEDIA_BUCKET, {
        public: true,
        fileSizeLimit: 52428800,
      });
    }
  } catch (err) {
    console.warn("ensureMediaBucket warning:", err);
  }
  return supabase;
}

