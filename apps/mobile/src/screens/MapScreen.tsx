import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useKinship } from "../store/StoreProvider";
import { MutedText } from "../ui/components";
import { colors, radius, space, type } from "../ui/theme";

const nameOf = (name?: string) => (name && name.trim()) || "Unnamed";

/**
 * Diaspora view. A dependency-free "where our family is" summary, grouped by
 * country and place. (An interactive pin-map needs native maps — deferred;
 * the web preview carries a real map for review.)
 */
export function MapScreen() {
  const { store } = useKinship();
  if (!store) {
    return (
      <View style={styles.center}>
        <MutedText>Loading…</MutedText>
      </View>
    );
  }

  // country -> place label -> [person names]
  const byCountry = new Map<string, Map<string, string[]>>();
  let placeCount = 0;
  for (const p of store.listPeople()) {
    if (p.isPlaceholder) continue;
    for (const pl of p.places ?? []) {
      placeCount++;
      const country = pl.country?.trim() || "Unknown country";
      if (!byCountry.has(country)) byCountry.set(country, new Map());
      const labels = byCountry.get(country)!;
      const label = pl.label.trim();
      if (!labels.has(label)) labels.set(label, []);
      labels.get(label)!.push(nameOf(p.displayName));
    }
  }
  const countries = [...byCountry.keys()].sort((a, b) => a.localeCompare(b));

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Text style={type.heading}>Where our family is</Text>
      {placeCount === 0 ? (
        <View style={styles.card}>
          <Text style={type.body}>No places yet.</Text>
          <MutedText>Open a person and add where they live or come from. Family then shows up here, grouped by place.</MutedText>
        </View>
      ) : (
        <>
          <Text style={[type.muted, { marginTop: space.xs, marginBottom: space.md }]}>
            {placeCount} place{placeCount === 1 ? "" : "s"} across {countries.length} countr{countries.length === 1 ? "y" : "ies"}
          </Text>
          {countries.map((country) => {
            const labels = byCountry.get(country)!;
            const labelList = [...labels.keys()].sort((a, b) => a.localeCompare(b));
            return (
              <View key={country} style={styles.card}>
                <Text style={styles.country}>{country}</Text>
                {labelList.map((label) => (
                  <View key={label} style={styles.placeRow}>
                    <Text style={type.body}>📍 {label}</Text>
                    <Text style={type.muted}>{labels.get(label)!.join(", ")}</Text>
                  </View>
                ))}
              </View>
            );
          })}
          <MutedText>A person who sits in two places bridges two clusters — those are the links discovery leans on later. An interactive pin-map comes with native maps.</MutedText>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  body: { padding: space.lg },
  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.lg, padding: space.lg, marginTop: space.md,
  },
  country: { ...type.body, fontWeight: "700", marginBottom: space.sm, color: colors.accent },
  placeRow: { marginBottom: space.sm },
});
