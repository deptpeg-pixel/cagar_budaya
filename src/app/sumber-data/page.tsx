import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Sumber Data & Standar SK | Cagar Budaya GPIB",
  description:
    "Penjelasan sumber data inventaris, kategori penetapan SK Cagar Budaya, dan pemetaan geografis pada portal Cagar Budaya GPIB.",
};

export default function SumberDataPage() {
  return (
    <PolicyPageShell
      activeSlug="sumber"
      eyebrow="Metodologi & Referensi"
      title="Sumber Data & Standar SK"
      subtitle="Rujukan klasifikasi penetapan hukum bangunan cagar budaya dan pemetaan geografis gedung gereja bersejarah GPIB."
      lastUpdated="Desember 2026"
    >
      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-3">
        <h2 className="text-base font-serif font-bold text-ink">
          1. Empat Tingkat Penetapan Hukum
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-ink">Nasional:</strong> Ditetapkan oleh
            Kementerian terkait melalui Keputusan Menteri sebagai Cagar Budaya
            Peringkat Nasional.
          </li>
          <li>
            <strong className="text-ink">Provinsi:</strong> Ditetapkan melalui
            Keputusan Gubernur pada tingkat provinsi.
          </li>
          <li>
            <strong className="text-ink">Kota:</strong> Ditetapkan melalui
            Keputusan Wali Kota untuk wilayah pemerintahan kota.
          </li>
          <li>
            <strong className="text-ink">Kabupaten:</strong> Ditetapkan melalui
            Keputusan Bupati untuk wilayah pemerintahan kabupaten.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          2. Data Geografis &amp; Peta
        </h2>
        <p>
          Peta interaktif memanfaatkan lapisan peta dari{" "}
          <strong>OpenStreetMap</strong> serta titik koordinat geografis yang
          telah diverifikasi untuk masing-masing gedung gereja bersejarah GPIB di
          seluruh Indonesia.
        </p>
      </section>

      <section className="rounded-2xl border border-outline bg-surface p-5 space-y-2">
        <h2 className="text-base font-serif font-bold text-ink">
          3. Rujukan Resmi Institusi
        </h2>
        <p>
          Informasi kelembagaan Gereja Protestan di Indonesia bagian Barat (GPIB)
          secara menyeluruh dapat diakses melalui situs resmi{" "}
          <a
            href="https://gpib.or.id/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent-strong hover:underline"
          >
            https://gpib.or.id/
          </a>
          .
        </p>
      </section>
    </PolicyPageShell>
  );
}

