import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, radius, space, type } from "./theme";

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type Tone = "neutral" | "ok" | "caution" | "warn" | "accent";

const toneMap: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: colors.line, fg: colors.ink },
  ok: { bg: colors.okSoft, fg: colors.ok },
  caution: { bg: colors.cautionSoft, fg: colors.caution },
  warn: { bg: colors.warnSoft, fg: colors.warn },
  accent: { bg: colors.accentSoft, fg: colors.accent },
};

export function Badge({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const t = toneMap[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={[styles.badgeText, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export function MutedText({ children }: { children: React.ReactNode }) {
  return <Text style={type.muted}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: space.lg,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
  badgeText: { fontSize: 12, fontWeight: "600" },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    marginRight: space.sm,
    marginBottom: space.sm,
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontSize: 14, color: colors.ink },
  chipTextSelected: { color: "#fff", fontWeight: "600" },
});
