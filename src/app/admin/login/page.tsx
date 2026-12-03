"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, Mail, ArrowLeft, KeyRound, AlertCircle } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      if (isSupabaseConfigured && supabase) {
        // Authenticate with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          router.push("/admin");
          return;
        }
      } else {
        setErrorMsg("Supabase belum dikonfigurasi. Atur variabel lingkungan Supabase terlebih dahulu.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal masuk ke sistem admin";
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-canvas text-ink grain-overlay">
      {/* Return to public site */}
      <div className="w-full max-w-md mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-ink-secondary hover:text-accent-strong transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Halaman Publik</span>
        </Link>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-surface border border-outline rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl overflow-hidden border border-accent/40 shadow-lg shadow-accent/15 flex items-center justify-center bg-surface">
            <img 
              src="/favicon.png" 
              alt="Logo Cagar Budaya GPIB" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h1 className="text-2xl font-serif font-bold text-ink">
            Masuk Pengelola Admin
          </h1>
          <p className="text-xs text-ink-secondary">
            Panel kurator data & arsip Cagar Budaya GPIB
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-danger/20 border border-danger/40 text-danger text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-danger flex-shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Email Kurator / Admin
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@heritage.com"
                className="w-full bg-surface border border-outline focus:border-accent rounded-xl pl-9 pr-3 py-2.5 text-xs text-ink placeholder-ink-muted focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono uppercase tracking-wider text-ink-secondary">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface border border-outline focus:border-accent rounded-xl pl-9 pr-3 py-2.5 text-xs text-ink placeholder-ink-muted focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-accent to-accent text-accent-contrast font-semibold text-xs hover:brightness-110 shadow-lg shadow-accent/20 flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4" />
            <span>{isLoading ? "Memeriksa Kredensial..." : "Masuk ke Panel Admin"}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-outline text-center space-y-1.5">
          <p className="text-[11px] text-ink-muted">
            {isSupabaseConfigured ? (
              <span className="text-status-city">● Terhubung ke Supabase Auth</span>
            ) : (
              <span className="text-accent-strong">
                Supabase belum dikonfigurasi
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

