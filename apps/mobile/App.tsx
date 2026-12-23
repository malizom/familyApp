import React, { useState } from "react";
import { SafeAreaView, View, Text, Pressable, StyleSheet, StatusBar, Platform } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { SalutationScreen } from "./src/screens/SalutationScreen";
import { AdvisoryScreen } from "./src/screens/AdvisoryScreen";
import { colors, space, type } from "./src/ui/theme";

type Tab = "salutation" | "advisory";

// Deliberately minimal navigation (a two-tab switch) for this offline demo
// slice. Expo Router can replace it when the screen count grows — see README.
export default function App() {
  const [tab, setTab] = useState<Tab>("salutation");

  return (
    <SafeAreaView style={styles.root}>
      <ExpoStatusBar style="dark" />
      <View style={styles.header}>
        <Text style={type.title}>familyApp</Text>
        <Text style={type.muted}>Zulu · offline preview</Text>
      </View>

      <View style={styles.content}>
        {tab === "salutation" ? <SalutationScreen /> : <AdvisoryScreen />}
      </View>

      <View style={styles.tabBar}>
        <TabButton label="Salutations" active={tab === "salutation"} onPress={() => setTab("salutation")} />
        <TabButton label="Clan check" active={tab === "advisory"} onPress={() => setTab("advisory")} />
      </View>
    </SafeAreaView>
  );
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.tabBtn} accessibilityRole="button">
      <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>{label}</Text>
      {active && <View style={styles.tabUnderline} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0,
  },
  header: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.sm,
  },
  content: { flex: 1 },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
  },
  tabBtn: { flex: 1, alignItems: "center", paddingVertical: space.md },
  tabBtnText: { fontSize: 15, color: colors.muted },
  tabBtnTextActive: { color: colors.accent, fontWeight: "700" },
  tabUnderline: {
    marginTop: space.xs,
    height: 3,
    width: 28,
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
});
