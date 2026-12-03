"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

type ActivationState = "checking" | "ready" | "invalid";

export default function AdminActivatePage() {
  const router = useRouter();
  const [activationState, setActivationState] = useState<ActivationState>("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const verifyInvitation = async () => {
      if (!isSupabaseConfigured || !supabase) {
        setErrorMessage("Supabase belum dikonfigurasi untuk aktivasi akun.");
        setActivationState("invalid");
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!isMounted) return;

      if (error) {
        setErrorMessage(error.message);
        setActivationState("invalid");
        return;
      }

      const appMetadata = data.session?.user.app_metadata;
      const roles = Array.isArray(appMetadata?.roles) ? appMetadata.roles : [];
      const isAdmin =
        appMetadata?.role === "admin" ||
        appMetadata?.role === "administrator" ||
        roles.includes("admin") ||
        roles.includes("administrator");

      if (!data.session || !isAdmin) {
        setErrorMessage(
          "Tautan undangan tidak valid, kedaluwarsa, atau akun ini belum memiliki akses admin."
        );
        setActivationState("invalid");
        return;
      }

      setActivationState("ready");
    };

    void verifyInvitation();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (password.length < 12) {
      setErrorMessage("Gunakan kata sandi baru dengan minimal 12 karakter.");
      return;
    }

    if (password !== confirmation) {
      setErrorMessage("Konfirmasi kata sandi belum cocok.");
      return;
    }

    if (!supabase) {
      setErrorMessage("Supabase belum dikonfigurasi.");
      return;
    }

    setIsSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setIsSaving(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setPassword("");
    setConfirmation("");
    router.replace("/admin");
  };

  return (
    <main className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-[#0f0e0c] text-[#f2eee6]">
      <div className="w-full max-w-md">
        <Link
          href="/admin/login"
          className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-[#a89f91] hover:text-[#e6c875]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke halaman masuk
        </Link>

        <section className="rounded-2xl border border-[#2c2822] bg-[#141311] p-5 sm:p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#c8a24a]/40 bg-[#c8a24a]/10 text-[#e6c875]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold">Aktivasi akun admin</h1>
              <p className="mt-1 text-xs text-[#a89f91]">
                Tetapkan kata sandi baru untuk menyelesaikan undangan.
              </p>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-red-800/40 bg-red-900/20 p-3 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activationState === "checking" ? (
            <div role="status" className="py-4 text-sm text-[#a89f91]">
              Memeriksa tautan undangan...
            </div>
          ) : activationState === "ready" ? (
            <form onSubmit={handleSetPassword} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-new-password"
                  className="text-xs font-mono uppercase tracking-wider text-[#d1c7b7]"
                >
                  Kata sandi baru
                </label>
                <input
                  id="admin-new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#2c2822] bg-[#181714] px-3 text-sm text-[#f2eee6] focus:border-[#c8a24a] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="text-xs font-mono uppercase tracking-wider text-[#d1c7b7]"
                >
                  Ulangi kata sandi
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  className="mt-1.5 min-h-12 w-full rounded-xl border border-[#2c2822] bg-[#181714] px-3 text-sm text-[#f2eee6] focus:border-[#c8a24a] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a24a] to-[#d4af37] text-sm font-bold text-[#11100e] hover:brightness-110 disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                {isSaving ? "Menyimpan..." : "Simpan kata sandi"}
              </button>
            </form>
          ) : (
            <p className="text-sm text-[#a89f91]">
              Buka tautan undangan terbaru dari email, lalu coba lagi.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
