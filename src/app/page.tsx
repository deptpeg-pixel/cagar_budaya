import type { Metadata } from "next";
import PublicArchiveApp from "@/components/PublicArchiveApp";
import { getServerBangunanList } from "@/lib/supabase/cagar-budaya-server";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ monumen?: string }>;
}

function findMonument(
  items: Awaited<ReturnType<typeof getServerBangunanList>>["items"],
  monumenParam?: string
) {
  if (!monumenParam) return null;
  const normalized = monumenParam.trim().toLowerCase();
  return (
    items.find(
      (b) => b.id.toLowerCase() === normalized || String(b.no) === normalized
    ) || null
  );
}

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const { monumen } = await searchParams;
  const { items } = await getServerBangunanList();
  const matched = findMonument(items, monumen);

  if (matched) {
    const heroPhoto = matched.fotos?.[0]?.src;
    const isValidPhoto =
      heroPhoto && /^https?:\/\//i.test(heroPhoto) && !/\.(mp4|webm|mov|mkv)$/i.test(heroPhoto);
    const description = `${matched.didirikan || "Bangunan Bersejarah"} · Status ${matched.status} · ${matched.alamat}. ${matched.narasi}`.slice(
      0,
      260
    );

    return {
      title: `${matched.nama} — Cagar Budaya GPIB`,
      description,
      openGraph: {
        title: `${matched.nama} — Cagar Budaya GPIB`,
        description,
        images: isValidPhoto
          ? [{ url: heroPhoto, alt: matched.nama }]
          : [{ url: "/og-image.jpg", width: 1200, height: 630, alt: matched.nama }],
      },
      twitter: {
        card: "summary_large_image",
        title: `${matched.nama} — Cagar Budaya GPIB`,
        description,
        images: [isValidPhoto ? heroPhoto : "/og-image.jpg"],
      },
    };
  }

  const count = items.length;
  const mappedCount = items.filter(
    (b) =>
      b.lat !== null &&
      b.lng !== null &&
      Number.isFinite(b.lat) &&
      Number.isFinite(b.lng)
  ).length;

  const description = `Eksibisi digital & inventarisasi resmi ${count} bangunan cagar budaya bersejarah GPIB (${mappedCount} titik terpetakan di Nusantara) beserta sejarah arsitektur, tahun pendirian, dan surat keputusan pelestariannya.`;

  return {
    title: `Cagar Budaya GPIB (${count} Situs) — Arsip Arsitektur & Sejarah Nusantara`,
    description,
    openGraph: {
      title: `Cagar Budaya GPIB — ${count} Warisan Arsitektur & Iman di Nusantara`,
      description,
    },
    twitter: {
      title: `Cagar Budaya GPIB — ${count} Warisan Arsitektur & Iman di Nusantara`,
      description,
    },
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { monumen } = await searchParams;
  const { items } = await getServerBangunanList();
  const matched = findMonument(items, monumen);

  return (
    <PublicArchiveApp
      initialItems={items}
      initialMonumenId={matched?.id ?? null}
    />
  );
}
