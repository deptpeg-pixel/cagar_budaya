export const typography = {
  fonts: {
    serif: "var(--font-serif)",
    sans: "var(--font-sans)",
    mono: "var(--font-mono)",
  },
  styles: {
    heroTitle: "ui-display-title",
    sectionTitle: "ui-section-title",
    cardTitle: "ui-card-title",
    eyebrow: "ui-eyebrow",
    narrative: "ui-narrative",
    metaLabel: "ui-meta",
    metaValue: "ui-meta-value",
    plaqueText: "ui-plaque",
    metricCounter: "ui-metric",
  },
  scale: {
    xs: "var(--type-xs)",
    sm: "var(--type-sm)",
    base: "var(--type-base)",
    lg: "var(--type-lg)",
    xl: "var(--type-xl)",
    "2xl": "var(--type-2xl)",
    "3xl": "var(--type-3xl)",
    "4xl": "var(--type-4xl)",
    "5xl": "var(--type-5xl)",
    "6xl": "var(--type-6xl)",
  },
} as const;

export type TypographyPresetKey = keyof typeof typography.styles;
