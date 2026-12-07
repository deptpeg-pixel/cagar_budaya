import { CagarBudayaItem, CagarBudayaStatus, SkStatus } from "@/lib/types";

/**
 * Resolves the SK legal document status ("resmi" | "proses" | "belum")
 * from explicit `skStatus` or falls back to inspecting the `sk` string.
 */
export function resolveSkStatus(item: {
  skStatus?: SkStatus;
  sk?: string;
}): SkStatus {
  if (
    item.skStatus === "resmi" ||
    item.skStatus === "proses" ||
    item.skStatus === "belum"
  ) {
    return item.skStatus;
  }

  const raw = (item.sk || "").trim().toLowerCase();
  if (!raw || raw === "-" || raw === "—" || /^belum/i.test(raw)) {
    return "belum";
  }
  if (/proses|pengajuan|usulan|tahap/i.test(raw)) {
    return "proses";
  }
  return "resmi";
}

export function getSkStatusMeta(status: SkStatus): {
  label: string;
  shortLabel: string;
  badgeClass: string;
} {
  switch (status) {
    case "resmi":
      return {
        label: "SK Penetapan Resmi",
        shortLabel: "SK Resmi",
        badgeClass:
          "border-status-city/40 bg-status-city/15 text-status-city-strong",
      };
    case "proses":
      return {
        label: "Dalam Proses Penetapan",
        shortLabel: "Dalam Proses",
        badgeClass:
          "border-accent/40 bg-accent/15 text-accent-strong",
      };
    case "belum":
    default:
      return {
        label: "Belum Ditetapkan",
        shortLabel: "Belum Ada SK",
        badgeClass: "border-outline bg-surface-raised text-ink-muted",
      };
  }
}

export const STATUS_LIST: CagarBudayaStatus[] = [
  "Nasional",
  "Provinsi",
  "Kota",
  "Kabupaten",
];

export interface EraDossier {
  id: "all" | "17" | "18" | "19" | "20";
  label: string;
  sub: string;
  periodTag: string;
  desc: string;
  historicalContext: string;
  architecturalTraits: string[];
  uniqueNotes: string;
}

export const ERA_DOSSIERS: EraDossier[] = [
  {
    id: "all",
    label: "Seluruh Periode (1676–2004)",
    sub: "Monumen Bersejarah",
    periodTag: "Lintasan Tiga Abad Lebih",
    desc: "Lintasan lengkap lebih dari tiga abad warisan arsitektur gereja di Indonesia.",
    historicalContext:
      "Koleksi cagar budaya GPIB merekam jejak panjang perjumpaan iman, kota-kota tua pesisir, hingga pertumbuhan pusat pemerintahan modern di Nusantara. Dari gereja-gereja awal era VOC dan komunitas Mardijker di Batavia, berlanjut ke masa Indische Kerk di kota garnisun dan pusat perkebunan Jawa, Sumatera, Sulawesi, hingga pembangunan jemaat pasca-kemerdekaan Indonesia.",
    architecturalTraits: [
      "Evolusi langgam lengkap: Barok awal, Kubah Oktagonal abad ke-18, Klasikisme Rotunda & Neo-Gotik abad ke-19, hingga Nieuwe Bouwen / Art Deco tropis & arsitektur modern abad ke-20.",
      "Adaptasi iklim tropis Nusantara melalui dinding bata tebal, plafon tinggi, kisi-kisi ventilasi silang, dan serambi pelindung matahari serta hujan.",
      "Kekayaan benda pusaka liturgi: organ pipa kuno, mimbar ukir kayu jati Barok, lonceng menara, dan Alkitab berbahasa Belanda abad ke-17.",
    ],
    uniqueNotes:
      "Sebanyak 4 tingkat penetapan hukum (Nasional, Provinsi, Kota, dan Kabupaten) melindungi bangunan-bangunan ini sebagai warisan budaya aktif yang tetap melayani peribadatan hingga hari ini.",
  },
  {
    id: "17",
    label: "Abad XVII (< 1700)",
    sub: "Era Barok & Portugis",
    periodTag: "Akar Kekristenan Nusantara",
    desc: "Periode paling awal kekristenan di Nusantara dengan konstruksi batu bata tebal dan mimbar ukir Barok.",
    historicalContext:
      "Abad ke-17 menandai berdirinya rumah-rumah ibadah Protestan tertua di Batavia bagi komunitas berbahasa Portugis dan kaum Mardijker (keturunan Portugis yang dimerdekakan). Bangunan pada era ini dibangun di luar maupun di pinggiran benteng kota Batavia sebagai pusat kehidupan rohani, pendidikan, dan kebudayaan awal seperti tradisi Keroncong Tugu.",
    architecturalTraits: [
      "Denah aula persegi panjang sederhana yang kokoh dengan struktur dinding batu bata masif berlapis plester kapur untuk meredam panas tropis.",
      "Interior bercorak Barok awal: mimbar kayu ukir berkanopi tinggi di tengah ruang, bangku-bangku kayu jati bersejarah, serta jendela lengkung tinggi berdaun ganda.",
      "Langit-langit melengkung (barrel vault) berbahan kayu yang mendukung akustik jemaat dan organ pipa klasik.",
    ],
    uniqueNotes:
      "GPIB Sion Jakarta (1695, dahulu Portugeesche Buitenkerk) masih berdiri tegak dan aktif beribadah hingga kini dengan organ pipa serta mimbar Barok asli, sementara GPIB Tugu (1676) menjadi saksi lahirnya komunitas Mardijker dan Keroncong Tugu.",
  },
  {
    id: "18",
    label: "Abad XVIII (1700–1799)",
    sub: "Era Kubah Oktagonal",
    periodTag: "Simbol Kota Lama & Akustik Kubah",
    desc: "Ditandai dengan lahirnya mahakarya kubah tembaga Gereja Blenduk Semarang.",
    historicalContext:
      "Memasuki pertengahan abad ke-18, perdagangan pesisir utara Jawa berkembang pesat dan melahirkan kota-kota pelabuhan kolonial seperti Semarang. Pembangunan gereja tidak lagi sekadar aula fungsional, melainkan dirancang sebagai penanda visual utama (landmark) di jantung kawasan Kota Lama yang mencerminkan kemegahan teknik konstruksi Eropa di tanah tropis.",
    architecturalTraits: [
      "Denah terpusat berbentuk segi delapan (oktagonal) yang menopang kubah tembaga setengah bola yang ikonik ('Blenduk').",
      "Fasad simetris dengan portiko bertiang klasik dan menara jam kembar di sisi depan yang mengapit pintu masuk utama.",
      "Galeri balkon melingkar di bagian dalam ruang ibadah dengan tangga putar besi dan akustik ruang berpusat di bawah kubah.",
    ],
    uniqueNotes:
      "GPIB Immanuel Semarang (1753), atau Gereja Blenduk, merupakan salah satu gereja Kristen tertua di Jawa Tengah yang kubah tembaganya menjadi ikon arsitektur abadi Kota Lama Semarang.",
  },
  {
    id: "19",
    label: "Abad XIX (1800–1899)",
    sub: "Era Klasikisme & Neo-Gotik",
    periodTag: "Zaman Keemasan Rotunda & Gereja Besi",
    desc: "Zaman keemasan arsitektur rotunda Dorika hingga menara Neo-Gotik dan gereja konstruksi baja.",
    historicalContext:
      "Abad ke-19 merupakan era ekspansi luas Indische Kerk seiring berkembangnya jaringan kota garnisun, pusat pemerintahan Hindia Belanda, dan kota-kota pedalaman di Jawa, Sulawesi, hingga Kepulauan Riau. Arsitek profesional dan zending mulai menerapkan kaidah Klasikisme Eropa maupun kebangkitan Neo-Gotik dengan sentuhan rekayasa material industri abad ke-19.",
    architecturalTraits: [
      "Langgam Klasikisme / Neoklasik Indisch: denah bundar (rotunda) berkubah konsentris dan serambi bertiang Dorika seperti Willemskerk (GPIB Immanuel Jakarta, 1839).",
      "Langgam Neo-Gotik kolonial: menara lonceng runcing, busur lancip (pointed arch), dan jendela kaca patri seperti di Yogyakarta (1857), Malang (1861), dan Makassar (1885).",
      "Eksperimen material industri langka: struktur konstruksi baja dan dinding bata merah pada 'Gereja Merah' GPIB Immanuel Probolinggo (1862).",
    ],
    uniqueNotes:
      "Periode ini melahirkan sebaran lintas pulau dari Tanjung Pinang (1835), Parepare (1825), Makassar (1885), hingga koridor Malioboro Yogyakarta, Alun-alun Magelang, Salatiga, Surakarta, dan Lapangan Banteng Jakarta.",
  },
  {
    id: "20",
    label: "Abad XX–XXI (1900+)",
    sub: "Era Art Deco & Modern Tropis",
    periodTag: "Modernisme Tropis & Pascakemerdekaan",
    desc: "Perpaduan langgam Eropa modern, Art Deco tropis karya arsitek ternama, hingga era pascakemerdekaan.",
    historicalContext:
      "Pada awal hingga pertengahan abad ke-20, arsitektur gereja di Indonesia bergerak menuju langgam modern Nieuwe Bouwen, Art Deco tropis, hingga ekspresi arsitektur nasional pascakemerdekaan. Gedung-gedung gereja dirancang oleh arsitek kenamaan Hindia Belanda yang menyesuaikan orientasi bangunan terhadap arah matahari, curah hujan, dan tata kota taman (garden city) seperti Menteng dan Bandung.",
    architecturalTraits: [
      "Gaya Nieuwe Bouwen dan Art Deco Tropis dengan garis geometris tegas, bukaan ventilasi besar, dan menara penunjuk arah angin berbentuk ayam jantan (Bogor & Pasar Baru).",
      "Karya arsitek terkemuka seperti F.J.L. Ghijsels (GPIB Paulus Menteng, 1936) dan Prof. Ir. C.P. Wolff Schoemaker (GPIB Bethel Bandung, 1925).",
      "Perpaduan atap limasan kayu tropis dan ornamen menara khas di luar Jawa seperti Indische Kerk Medan (1912) serta arsitektur modern era 1950–1960-an di Kebayoran Baru & Surabaya.",
    ],
    uniqueNotes:
      "Di balik kemegahan arsitekturnya, gereja era ini juga menyimpan pusaka bersejarah lintas zaman, seperti organ pipa dan Alkitab kuno tahun 1618 di GPIB Immanuel Bondowoso.",
  },
];

export interface EraMetadata {
  id: "17" | "18" | "19" | "20";
  centuryLabel: string;
  styleLabel: string;
}

/**
 * Safely extracts a 4-digit founding year (1500..2099) from free-text dates
 * like "23 Oktober 1695" or "Tahun 1879/1880", avoiding day+year concatenation bugs.
 */
export function extractFoundedYear(
  didirikan?: string | null,
  fallbackYear?: number | null
): number | null {
  if (didirikan) {
    const match = didirikan.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  if (
    fallbackYear &&
    Number.isFinite(fallbackYear) &&
    fallbackYear >= 1500 &&
    fallbackYear <= 2099
  ) {
    return fallbackYear;
  }
  return null;
}

export function getEraInfo(
  tahun?: number | null,
  didirikan?: string | null,
  eraOverride?: string | null
): EraMetadata | null {
  if (eraOverride === "17") {
    return {
      id: "17",
      centuryLabel: "Abad XVII",
      styleLabel: "Era Barok & Portugis",
    };
  }
  if (eraOverride === "18") {
    return {
      id: "18",
      centuryLabel: "Abad XVIII",
      styleLabel: "Era Kubah Oktagonal",
    };
  }
  if (eraOverride === "19") {
    return {
      id: "19",
      centuryLabel: "Abad XIX",
      styleLabel: "Era Klasikisme & Neo-Gotik",
    };
  }
  if (eraOverride === "20") {
    return {
      id: "20",
      centuryLabel: "Abad XX–XXI",
      styleLabel: "Era Art Deco & Modern Tropis",
    };
  }

  const validYear = extractFoundedYear(didirikan, tahun);
  if (!validYear) return null;
  if (validYear < 1700) {
    return {
      id: "17",
      centuryLabel: "Abad XVII",
      styleLabel: "Era Barok & Portugis",
    };
  }
  if (validYear < 1800) {
    return {
      id: "18",
      centuryLabel: "Abad XVIII",
      styleLabel: "Era Kubah Oktagonal",
    };
  }
  if (validYear < 1900) {
    return {
      id: "19",
      centuryLabel: "Abad XIX",
      styleLabel: "Era Klasikisme & Neo-Gotik",
    };
  }
  return {
    id: "20",
    centuryLabel: validYear >= 1950 ? "Abad XX (Pascakemerdekaan)" : "Abad XX",
    styleLabel:
      validYear >= 1950 ? "Era Modern Pascakemerdekaan" : "Era Art Deco & Tropis",
  };
}

const KNOWN_CITIES = [
  "Jakarta",
  "Semarang",
  "Bogor",
  "Yogyakarta",
  "Kediri",
  "Probolinggo",
  "Bandung",
  "Magelang",
  "Purworejo",
  "Salatiga",
  "Surakarta",
  "Tegal",
  "Cilacap",
  "Surabaya",
  "Malang",
  "Batu",
  "Bondowoso",
  "Singaraja",
  "Makassar",
  "Parepare",
  "Medan",
  "Bandar Lampung",
  "Padang",
  "Tanjung Pinang",
  "Pangkalpinang",
  "Pematang Siantar",
];

/**
 * Extracts a normalized city/region label for filtering and architectural cards.
 */
export function extractCityLabel(item: Pick<CagarBudayaItem, "nama" | "alamat">): string {
  const combined = `${item.nama} ${item.alamat}`.toLowerCase();
  for (const city of KNOWN_CITIES) {
    if (combined.includes(city.toLowerCase())) {
      return city;
    }
  }
  if (combined.includes("makasar")) return "Makassar";
  if (combined.includes("yogya")) return "Yogyakarta";
  if (combined.includes("siangaraja")) return "Singaraja";
  if (combined.includes("lampung")) return "Bandar Lampung";
  if (combined.includes("siantar")) return "Pematang Siantar";

  const commaParts = item.nama.split(",");
  if (commaParts.length > 1) {
    return commaParts[commaParts.length - 1].trim();
  }
  return "Nusantara";
}

