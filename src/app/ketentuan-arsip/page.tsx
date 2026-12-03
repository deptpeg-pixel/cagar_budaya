import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Ketentuan & Hak Cipta Arsip | Cagar Budaya GPIB",
  description:
    "Ketentuan penggunaan konten, narasi sejarah, dan dokumentasi foto/video pada portal Cagar Budaya GPIB.",
};

export default function KetentuanArsipPage() {
  return (
    <PolicyPageShell
      activeSlug="ketentuan"
      eyebrow="Tata Kelola & Atribusi"
      title="Ketentuan & Hak Cipta Arsip"
      subtitle="Pedoman pemanfaatan data inventaris, narasi sejarah, dan dokumentasi arsitektur pada portal Cagar Budaya GPIB."
      lastUpdated="Desember 2026"
    >
      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          1. Tujuan Pemanfaatan Publik
        </h2>
        <p>
          Seluruh informasi pada portal ini disediakan untuk mendukung pelestarian
          warisan budaya bangsa, penelitian sejarah dan arsitektur, edukasi
          publik, serta pelayanan informasi jemaat di lingkungan Gereja Protestan
          di Indonesia bagian Barat (GPIB).
        </p>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          2. Atribusi &amp; Penggunaan Non-Komersial
        </h2>
        <p>
          Kutipan narasi, data status penetapan, dan dokumentasi visual dapat
          digunakan untuk keperluan non-komersial, akademik, maupun peliputan
          dengan mencantumkan sumber resmi:{" "}
          <strong>Arsip Cagar Budaya GPIB</strong>.
        </p>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          3. Pembaruan &amp; Koreksi Data
        </h2>
        <p>
          Data terus disempurnakan seiring pemutakhiran Surat Keputusan (SK)
          penetapan cagar budaya maupun penambahan dokumentasi jemaat. Apabila
          ditemukan kekeliruan data sejarah atau koordinat lokasi, silakan
          menghubungi Majelis Sinode GPIB melalui portal resmi{" "}
          <a
            href="https://gpib.or.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-strong hover:underline"
          >
            Portal Resmi GPIB
          </a>
          .
        </p>
      </section>
    </PolicyPageShell>
  );
}

