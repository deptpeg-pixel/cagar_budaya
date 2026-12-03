import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Cagar Budaya GPIB",
  description:
    "Kebijakan privasi pengunjung situs arsip dan eksibisi Cagar Budaya Gereja Protestan di Indonesia bagian Barat (GPIB).",
};

export default function KebijakanPrivasiPage() {
  return (
    <PolicyPageShell
      activeSlug="privasi"
      eyebrow="Tata Kelola & Privasi"
      title="Kebijakan Privasi"
      subtitle="Komitmen Arsip Cagar Budaya GPIB dalam menjaga privasi pengunjung dan transparansi penggunaan teknologi situs."
      lastUpdated="Desember 2026"
    >
      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          1. Pengumpulan Data Pengunjung Publik
        </h2>
        <p>
          Situs publik <strong>Cagar Budaya GPIB</strong> bersifat informatif dan
          terbuka untuk umum. Kami tidak mewajibkan pendaftaran akun, tidak
          mengumpulkan data pribadi sensitif, serta tidak menggunakan pelacak
          iklan pihak ketiga terhadap pengunjung umum.
        </p>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          2. Penyimpanan Lokal (Local Storage &amp; PWA)
        </h2>
        <p>
          Browser Anda hanya menyimpan preferensi tampilan (seperti pilihan tema
          terang/gelap) dan cache ringan Progressive Web App (PWA) secara lokal
          di perangkat Anda agar situs dapat dimuat lebih cepat dan nyaman
          digunakan kembali.
        </p>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          3. Tautan Eksternal &amp; Peta Pihak Ketiga
        </h2>
        <p>
          Halaman ini memuat peta interaktif OpenStreetMap, tautan menuju Google
          Maps, WhatsApp, serta portal resmi{" "}
          <a
            href="https://gpib.or.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-strong hover:underline"
          >
            Portal Resmi GPIB
          </a>
          . Saat Anda membuka tautan atau peta eksternal tersebut, kebijakan
          privasi masing-masing penyedia layanan berlaku.
        </p>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          4. Akses Pengelola (Admin &amp; Kurator)
        </h2>
        <p>
          Akses panel pengelola dibatasi khusus bagi kurator dan administrator
          resmi yang terautentikasi melalui Supabase Auth untuk menjaga keakuratan
          dan integritas data arsip sejarah.
        </p>
      </section>
    </PolicyPageShell>
  );
}

