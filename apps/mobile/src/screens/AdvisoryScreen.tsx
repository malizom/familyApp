import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { listClans, advisoryBetweenClans } from "@familyapp/clan-library";
import { Card, Chip, Badge, MutedText } from "../ui/components";
import { colors, space, type } from "../ui/theme";

export function AdvisoryScreen() {
  const clanNames = useMemo(() => listClans().map((c) => c.clanName), []);
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);

  const result = a && b ? advisoryBetweenClans(a, b) : null;

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Text style={type.heading}>Clan-pair advisory</Text>
      <Text style={[type.muted, { marginTop: space.xs, marginBottom: space.lg }]}>
        Pick two people's clans to see whether they are regarded as clan-kin.
        Advisory only — not a ruling.
      </Text>

      <Text style={styles.label}>Person A — clan</Text>
      <View style={styles.chips}>
        {clanNames.map((name) => (
          <Chip key={"a-" + name} label={name} selected={a === name} onPress={() => setA(name)} />
        ))}
      </View>

      <Text style={[styles.label, { marginTop: space.lg }]}>Person B — clan</Text>
      <View style={styles.chips}>
        {clanNames.map((name) => (
          <Chip key={"b-" + name} label={name} selected={b === name} onPress={() => setB(name)} />
        ))}
      </View>

      {result && (
        <Card style={{ marginTop: space.xl }}>
          <Badge
            label={result.shareClan ? "Shared clan" : "No shared clan found"}
            tone={result.shareClan ? "caution" : "ok"}
          />
          <Text style={[type.body, { marginTop: space.md }]}>{result.message}</Text>
          {result.provisional && (
            <View style={{ marginTop: space.md }}>
              <MutedText>
                This result is provisional — at least one clan is unverified or unknown.
              </MutedText>
            </View>
          )}
        </Card>
      )}

      <View style={{ marginTop: space.xl }}>
        <MutedText>
          Reads inherited clan only (descent), never household. The full blood-path
          check arrives in a later phase; confirm with family elders.
        </MutedText>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.lg },
  label: { ...type.body, fontWeight: "600", marginBottom: space.sm, color: colors.ink },
  chips: { flexDirection: "row", flexWrap: "wrap" },
});
