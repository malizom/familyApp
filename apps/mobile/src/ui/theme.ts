// Minimal, warm, heritage-leaning palette. Kept tiny on purpose; a full
// design system is a later ticket. Light theme for legibility on low-end
// screens in bright conditions (field/reunion use).
export const colors = {
  bg: "#FBF7F0",
  surface: "#FFFFFF",
  ink: "#2A1E14",
  muted: "#7A6A58",
  accent: "#B45309",
  accentSoft: "#FDEBD2",
  line: "#E7DDCF",
  ok: "#15803D",
  okSoft: "#DCFCE7",
  caution: "#B91C1C",
  cautionSoft: "#FDE2E2",
  warn: "#9A6B00",
  warnSoft: "#FEF3C7",
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const type = {
  title: { fontSize: 24, fontWeight: "700" as const, color: colors.ink },
  heading: { fontSize: 18, fontWeight: "700" as const, color: colors.ink },
  body: { fontSize: 15, color: colors.ink },
  praise: { fontSize: 17, color: colors.ink, lineHeight: 26 },
  muted: { fontSize: 13, color: colors.muted },
};
