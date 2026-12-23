import React, { useState } from "react";
import { View, Text, ScrollView, FlatList, Pressable, StyleSheet } from "react-native";
import { listClans, getClan, type ClanEntry } from "@familyapp/clan-library";
import { Card, Badge, MutedText } from "../ui/components";
import { colors, radius, space, type } from "../ui/theme";

const COMPLETENESS_TONE = {
  full: "ok",
  "praise-names": "warn",
  partial: "warn",
} as const;

export function SalutationScreen() {
  const clans = listClans();
  const [selected, setSelected] = useState<string>(clans[0]?.clanName ?? "");
  const clan = getClan(selected);

  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        data={clans}
        keyExtractor={(c) => c.clanName}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.clanRow}
        renderItem={({ item }: { item: ClanEntry }) => {
          const active = item.clanName === selected;
          return (
            <Pressable
              onPress={() => setSelected(item.clanName)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {item.clanName}
              </Text>
            </Pressable>
          );
        }}
      />

      <ScrollView contentContainerStyle={styles.body}>
        {clan && <SalutationCard clan={clan} />}
      </ScrollView>
    </View>
  );
}

function SalutationCard({ clan }: { clan: ClanEntry }) {
  return (
    <Card>
      <Text style={type.title}>{clan.clanName}</Text>
      {clan.aliases.length > 0 && (
        <Text style={[type.muted, { marginTop: space.xs }]}>
          also: {clan.aliases.join(", ")}
        </Text>
      )}

      <View style={styles.badges}>
        <Badge label="izithakazelo" tone="accent" />
        <View style={{ width: space.sm }} />
        <Badge label={clan.completeness} tone={COMPLETENESS_TONE[clan.completeness]} />
      </View>

      <View style={styles.praiseBlock}>
        {clan.izithakazelo.map((line, i) => (
          <Text key={i} style={type.praise}>
            {line}
          </Text>
        ))}
      </View>

      <View style={styles.audioRow}>
        <Text style={type.muted}>
          {clan.audioAssetId ? "▶ Play salutation" : "Audio recording coming soon"}
        </Text>
      </View>

      <View style={styles.footnote}>
        <MutedText>
          Seed text, not yet elder-verified. Wording varies by family and region.
          {clan.sources.length > 0
            ? ` Source${clan.sources.length > 1 ? "s" : ""}: ${clan.sources.length}.`
            : ""}
        </MutedText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  clanRow: { paddingHorizontal: space.lg, paddingVertical: space.md },
  tab: {
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    marginRight: space.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tabActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  tabText: { color: colors.ink, fontSize: 14 },
  tabTextActive: { color: "#fff", fontWeight: "600" },
  body: { padding: space.lg, paddingTop: 0 },
  badges: { flexDirection: "row", alignItems: "center", marginTop: space.md },
  praiseBlock: {
    marginTop: space.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
    paddingLeft: space.md,
    gap: space.xs,
  },
  audioRow: { marginTop: space.lg },
  footnote: {
    marginTop: space.lg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: space.md,
  },
});
