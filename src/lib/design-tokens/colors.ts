export const browserChromeColor = "#080706";

export const colors = {
  accent: {
    primary: "var(--palette-accent)",
    strong: "var(--palette-accent-strong)",
    subtle: "var(--palette-accent-wash)",
    glow: "var(--palette-accent-glow)",
  },
  status: {
    national: {
      color: "var(--palette-status-national)",
      badgeClass: "status-badge status-badge--national",
    },
    provincial: {
      color: "var(--palette-status-provincial)",
      badgeClass: "status-badge status-badge--provincial",
    },
    city: {
      color: "var(--palette-status-city)",
      badgeClass: "status-badge status-badge--city",
    },
    district: {
      color: "var(--palette-status-district)",
      badgeClass: "status-badge status-badge--district",
    },
    unknown: {
      color: "var(--palette-ink-muted)",
      badgeClass: "status-badge",
    },
  },
  surface: {
    canvas: "var(--palette-canvas)",
    base: "var(--palette-surface)",
    raised: "var(--palette-surface-raised)",
    hover: "var(--palette-surface-hover)",
    outline: "var(--palette-outline)",
    outlineStrong: "var(--palette-outline-strong)",
    ink: "var(--palette-ink)",
    inkMuted: "var(--palette-ink-muted)",
    inkSubtle: "var(--palette-ink-secondary)",
  },
} as const;

export type StatusKey = Exclude<keyof typeof colors.status, "unknown">;

export function getStatusToken(status: string) {
  const normalized = status.trim().toLowerCase();

  if (normalized.includes("nasional")) return colors.status.national;
  if (normalized.includes("provinsi")) return colors.status.provincial;
  if (normalized.includes("kabupaten")) return colors.status.district;
  if (normalized.includes("kota")) return colors.status.city;

  return colors.status.unknown;
}
