import type { MetadataRoute } from "next";
import { browserChromeColor } from "@/lib/design-tokens/colors";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Cagar Budaya GPIB",
    short_name: "Cagar Budaya",
    description:
      "Inventarisasi bangunan cagar budaya GPIB dan peta sebaran warisan sejarah.",
    lang: "id-ID",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: browserChromeColor,
    theme_color: browserChromeColor,
    categories: ["education", "books", "travel"],
    icons: [
      {
        src: "/pwa-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
