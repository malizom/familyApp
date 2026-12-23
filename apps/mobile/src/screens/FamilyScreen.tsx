import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  StyleSheet,
} from "react-native";
import {
  computeAffiliations,
  zuluCulture,
  type Person,
  type Sex,
} from "@familyapp/descent-engine";
import { listClans } from "@familyapp/clan-library";
import { useKinship } from "../store/StoreProvider";
import { Card, Badge, Chip, MutedText } from "../ui/components";
import { colors, radius, space, type } from "../ui/theme";

const SEXES: Sex[] = ["male", "female", "unknown"];
const nameOf = (p?: Person) => p?.displayName?.trim() || "Unnamed";

function clanInfo(store: ReturnType<typeof useKinship>["store"], id: string) {
  if (!store) return { label: "—", tone: "neutral" as const };
  const aff = computeAffiliations(id, zuluCulture, store).find((a) => a.kind === "clan");
  if (!aff || aff.value === null) return { label: "clan unknown", tone: "warn" as const };
  return { label: aff.value, tone: aff.provisional ? ("warn" as const) : ("ok" as const) };
}

export function FamilyScreen() {
  const { store } = useKinship();
  const [addOpen, setAddOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);

  if (!store) {
    return (
      <View style={styles.center}>
        <MutedText>Loading your family…</MutedText>
      </View>
    );
  }

  const people = store.listPeople();
  const detailPerson = detailId ? store.getPerson(detailId) : undefined;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.headRow}>
          <Text style={type.heading}>Your family</Text>
          <Text style={type.muted}>{people.length} people</Text>
        </View>

        {people.length === 0 && (
          <Card style={{ marginTop: space.md }}>
            <Text style={type.body}>No one here yet.</Text>
            <MutedText>Add yourself first, then add parents and relatives. Everything is saved on this device and works offline.</MutedText>
          </Card>
        )}

        {people.map((p) => {
          const info = clanInfo(store, p.id);
          return (
            <Pressable key={p.id} onPress={() => setDetailId(p.id)} style={styles.personRow}>
              <View style={{ flex: 1 }}>
                <Text style={type.body}>{nameOf(p)}</Text>
                <Text style={type.muted}>{p.sex}</Text>
              </View>
              <Badge label={info.label} tone={info.tone} />
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => setAddOpen(true)} accessibilityRole="button">
        <Text style={styles.fabText}>＋ Add person</Text>
      </Pressable>

      <AddPersonModal visible={addOpen} onClose={() => setAddOpen(false)} />
      <PersonDetailModal
        person={detailPerson}
        onClose={() => setDetailId(null)}
      />
    </View>
  );
}

function AddPersonModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { store } = useKinship();
  const [name, setName] = useState("");
  const [sex, setSex] = useState<Sex>("unknown");
  const [clan, setClan] = useState<string | null>(null);
  const clans = listClans().map((c) => c.clanName);

  const reset = () => {
    setName("");
    setSex("unknown");
    setClan(null);
  };
  const save = () => {
    store?.addPerson({
      displayName: name.trim() || undefined,
      sex,
      assertedAffiliations: clan ? [{ kind: "clan", value: clan }] : undefined,
    });
    reset();
    onClose();
  };

  return (
    <Sheet visible={visible} title="Add person" onClose={() => { reset(); onClose(); }}>
      <Text style={styles.label}>Name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="e.g. Thandeka"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />

      <Text style={styles.label}>Sex</Text>
      <View style={styles.chips}>
        {SEXES.map((s) => (
          <Chip key={s} label={s} selected={sex === s} onPress={() => setSex(s)} />
        ))}
      </View>

      <Text style={styles.label}>Clan (if known)</Text>
      <View style={styles.chips}>
        <Chip label="Unknown" selected={clan === null} onPress={() => setClan(null)} />
        {clans.map((c) => (
          <Chip key={c} label={c} selected={clan === c} onPress={() => setClan(c)} />
        ))}
      </View>
      <MutedText>Set a clan only when it's directly known (e.g. a founder). For everyone else, link a parent and the clan is worked out automatically.</MutedText>

      <Pressable style={styles.primaryBtn} onPress={save}>
        <Text style={styles.primaryBtnText}>Save</Text>
      </Pressable>
    </Sheet>
  );
}

function PersonDetailModal({ person, onClose }: { person?: Person; onClose: () => void }) {
  const { store } = useKinship();
  if (!store || !person) return null;

  const info = clanInfo(store, person.id);
  const parentEdges = store
    .getParentEdges(person.id)
    .filter((e) => e.type === "genetic" || e.type === "lineage");
  const parentIds = new Set(parentEdges.map((e) => e.parentId));
  const candidates = store
    .listPeople()
    .filter((p) => p.id !== person.id && !parentIds.has(p.id));

  return (
    <Sheet visible={!!person} title={nameOf(person)} onClose={onClose}>
      <View style={{ marginBottom: space.md }}>
        <Badge label={info.label} tone={info.tone} />
      </View>

      <Text style={styles.label}>Parents</Text>
      {parentEdges.length === 0 && <MutedText>No parents linked yet.</MutedText>}
      {parentEdges.map((e) => {
        const parent = store.getPerson(e.parentId);
        return (
          <Text key={e.parentId + e.type} style={type.body}>
            • {nameOf(parent)} <Text style={type.muted}>({parent?.sex}, {e.type})</Text>
          </Text>
        );
      })}

      <Text style={[styles.label, { marginTop: space.lg }]}>Add a parent</Text>
      {candidates.length === 0 ? (
        <MutedText>Add more people first, then link them as parents.</MutedText>
      ) : (
        candidates.map((p) => (
          <Pressable
            key={p.id}
            style={styles.candidate}
            onPress={() => store.addParentEdge(p.id, person.id, "genetic")}
          >
            <Text style={type.body}>{nameOf(p)}</Text>
            <Text style={type.muted}>{p.sex} · tap to link</Text>
          </Pressable>
        ))
      )}

      <MutedText>
        Clan is read up the lineage (descent), not from who raised someone. Links here are genetic; unions, lobola and foster/rearing links come later.
      </MutedText>
    </Sheet>
  );
}

/** A simple bottom-sheet-style modal. */
function Sheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.sheetBackdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHead}>
            <Text style={type.heading}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Text style={styles.close}>Done</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  body: { padding: space.lg, paddingBottom: 96 },
  headRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  personRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: space.md,
    marginTop: space.sm,
  },
  fab: {
    position: "absolute",
    right: space.lg,
    bottom: space.lg,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    elevation: 3,
  },
  fabText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  label: { ...type.body, fontWeight: "600", marginTop: space.md, marginBottom: space.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  primaryBtn: {
    marginTop: space.xl,
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: space.md,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  candidate: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.sm,
  },
  sheetBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: space.lg,
    maxHeight: "88%",
  },
  sheetHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: space.sm,
  },
  close: { color: colors.accent, fontWeight: "700", fontSize: 15 },
});
