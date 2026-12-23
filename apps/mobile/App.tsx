import React, { useState } from "react";
import { SafeAreaView, View, Text, Pressable, StyleSheet, StatusBar, Platform } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { StoreProvider } from "./src/store/StoreProvider";
import { FamilyScreen } from "./src/screens/FamilyScreen";
import { SalutationScreen } from "./src/screens/SalutationScreen";
import { AdvisoryScreen } from "./src/screens/AdvisoryScreen";
import { MapScreen } from "./src/screens/MapScreen";
import { colors, space, type } from "./src/ui/theme";

type Tab = "family" | "map" | "salutation" | "advisory";

const TABS: { key: Tab; label: string }[] = [
  { key: "family", label: "Family" },
  { key: "map", label: "Map" },
  { key: "salutation", label: "Salutations" },
  { key: "advisory", label: "Clan check" },
];

// Deliberately minimal navigation (a tab switch) for this offline slice.
// Expo Router can replace it when the screen count grows — see README.
export default function App() {
  const [tab, setTab] = useState<Tab>("family");

  return (
    <StoreProvider>
      <SafeAreaView style={styles.root}>
        <ExpoStatusBar style="dark" />
        <View style={styles.header}>
          <Text style={type.title}>familyApp</Text>
          <Text style={type.muted}>Zulu · offline preview</Text>
        </View>

        <View style={styles.content}>
          {tab === "family" && <FamilyScreen />}
          {tab === "map" && <MapScreen />}
          {tab === "salutation" && <SalutationScreen />}
          {tab === "advisory" && <AdvisoryScreen />}
        </View>

        <View style={styles.tabBar}>
          {TABS.map((t) => (
            <Pressable key={t.key} onPress={() => setTab(t.key)} style={styles.tabBtn} accessibilityRole="button">
              <Text style={[styles.tabBtnText, tab === t.key && styles.tabBtnTextActive]}>{t.label}</Text>
              {tab === t.key && <View style={styles.tabUnderline} />}
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </StoreProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight ?? 0) : 0,
  },
  header: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.sm },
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
