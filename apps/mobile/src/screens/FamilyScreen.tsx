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
  type Union,
  type UnionType,
  type LobolaStatus,
} from "@familyapp/descent-engine";
import { listClans } from "@familyapp/clan-library";
import { CONSENT_PURPOSES } from "@familyapp/kinship-store";
import type { KinshipStore, ConsentPurpose, ConsentState } from "@familyapp/kinship-store";
import { findDuplicates, resolvePlaceholder } from "@familyapp/match-engine";
import { useKinship } from "../store/StoreProvider";
import { Badge, Chip, MutedText } from "../ui/components";
import { colors, radius, space, type } from "../ui/theme";

const SEXES: Sex[] = ["male", "female", "unknown"];
const UNION_TYPES: UnionType[] = ["marriage", "ukungena", "cohabitation"];
const LOBOLA: LobolaStatus[] = ["none", "partial", "full", "contested"];

const nameOf = (p?: Person) => p?.displayName?.trim() || "Unnamed";

const purposeLabel = (p: ConsentPurpose) =>
  p === "tree_inclusion" ? "Appear in this family tree" : "Findable by relatives (discovery)";
const CONSENT_STATES: ConsentState[] = ["granted", "declined", "not_asked"];
const stateLabel = (s: ConsentState) => (s === "not_asked" ? "not asked" : s);

function clanInfo(store: KinshipStore | null, id: string) {
  if (!store) return { label: "—", tone: "neutral" as const };
  const aff = computeAffiliations(id, zuluCulture, store).find((a) => a.kind === "clan");
  if (!aff || aff.value === null) return { label: "clan unknown", tone: "warn" as const };
  return { label: aff.value, tone: aff.provisional ? ("warn" as const) : ("ok" as const) };
}

function clanValueOf(store: KinshipStore, id: string): string | null {
  const aff = computeAffiliations(id, zuluCulture, store).find((a) => a.kind === "clan");
  return aff && aff.value ? aff.value : null;
}

function unionLabel(store: KinshipStore, u: Union): string {
  const a = nameOf(store.getPerson(u.partnerAId));
  const b = nameOf(store.getPerson(u.partnerBId));
  let s = `${a} & ${b} — ${u.type}, lobola ${u.lobolaStatus}`;
  if (u.type === "ukungena" && u.onBehalfOfPersonId) {
    s += ` (for ${nameOf(store.getPerson(u.onBehalfOfPersonId))})`;
  }
  if (u.houseId) {
    const h = store.getHouse(u.houseId);
    if (h) s += ` · ${h.label}`;
  }
  return s;
}

export function FamilyScreen() {
  const { store } = useKinship();
  const [addOpen, setAddOpen] = useState(false);
  const [unionsOpen, setUnionsOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [matchesOpen, setMatchesOpen] = useState(false);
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
  const dupCount = findDuplicates(people, { clanOf: (id) => clanValueOf(store, id) }).length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.headRow}>
          <Text style={type.heading}>Your family</Text>
          <Text style={type.muted}>
            {people.length} people ·{" "}
            <Text style={styles.link} onPress={() => setUnionsOpen(true)}>
              Unions ({store.listUnions().length})
            </Text>
            {"  ·  "}
            <Text style={styles.link} onPress={() => setBulkOpen(true)}>
              Quick-add
            </Text>
            {dupCount > 0 && (
              <>
                {"  ·  "}
                <Text style={styles.linkAlert} onPress={() => setMatchesOpen(true)}>
                  Matches ({dupCount})
                </Text>
              </>
            )}
          </Text>
        </View>

        {store.livingWithoutConsent("discovery").length > 0 && (
          <View style={styles.consentBanner}>
            <Text style={type.muted}>
              {store.livingWithoutConsent("discovery").length} living{" "}
              {store.livingWithoutConsent("discovery").length === 1 ? "person has" : "people have"} not
              granted discovery consent — discovery won't include them (POPIA). Set it in each person.
            </Text>
          </View>
        )}

        {people.length === 0 && (
          <View style={styles.card}>
            <Text style={type.body}>No one here yet.</Text>
            <MutedText>Add yourself first, then add parents and relatives. Everything is saved on this device and works offline.</MutedText>
          </View>
        )}

        {people.map((p) => {
          const info = clanInfo(store, p.id);
          const ph = p.isPlaceholder;
          return (
            <Pressable key={p.id} onPress={() => setDetailId(p.id)} style={styles.personRow}>
              <View style={{ flex: 1 }}>
                <Text style={type.body}>{ph ? "Unknown person" : nameOf(p)}</Text>
                <Text style={type.muted}>{ph ? "placeholder · tap to resolve" : p.sex}</Text>
              </View>
              <Badge label={ph ? "unknown" : info.label} tone={ph ? "neutral" : info.tone} />
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => setAddOpen(true)} accessibilityRole="button">
        <Text style={styles.fabText}>＋ Add person</Text>
      </Pressable>

      <AddPersonModal visible={addOpen} onClose={() => setAddOpen(false)} />
      <UnionsModal visible={unionsOpen} onClose={() => setUnionsOpen(false)} />
      <BulkAddModal visible={bulkOpen} onClose={() => setBulkOpen(false)} />
      <MatchesModal visible={matchesOpen} onClose={() => setMatchesOpen(false)} />
      <PersonDetailModal person={detailPerson} onClose={() => setDetailId(null)} />
    </View>
  );
}

function AddPersonModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { store } = useKinship();
  const [name, setName] = useState("");
  const [sex, setSex] = useState<Sex>("unknown");
  const [clan, setClan] = useState<string | null>(null);
  const clans = listClans().map((c) => c.clanName);

  const reset = () => { setName(""); setSex("unknown"); setClan(null); };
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
      <TextInput value={name} onChangeText={setName} placeholder="e.g. Thandeka" placeholderTextColor={colors.muted} style={styles.input} />

      <Text style={styles.label}>Sex</Text>
      <View style={styles.chips}>
        {SEXES.map((s) => <Chip key={s} label={s} selected={sex === s} onPress={() => setSex(s)} />)}
      </View>

      <Text style={styles.label}>Clan (if directly known)</Text>
      <View style={styles.chips}>
        <Chip label="Unknown" selected={clan === null} onPress={() => setClan(null)} />
        {clans.map((c) => <Chip key={c} label={c} selected={clan === c} onPress={() => setClan(c)} />)}
      </View>
      <MutedText>Set a clan only when it's directly known (e.g. a founder). For everyone else, link a parent or a union and the clan is worked out automatically.</MutedText>

      <Pressable style={styles.primaryBtn} onPress={save}><Text style={styles.primaryBtnText}>Save</Text></Pressable>
    </Sheet>
  );
}

function UnionsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { store } = useKinship();
  const [a, setA] = useState<string | null>(null);
  const [b, setB] = useState<string | null>(null);
  const [utype, setUtype] = useState<UnionType>("marriage");
  const [lobola, setLobola] = useState<LobolaStatus>("full");
  const [onBehalf, setOnBehalf] = useState<string | null>(null);
  const [houseId, setHouseId] = useState<string | null>(null);
  const [houseLabel, setHouseLabel] = useState("");

  if (!store) return null;
  const people = store.listPeople();
  const unions = store.listUnions();
  const houses = store.listHouses();

  const reset = () => { setA(null); setB(null); setUtype("marriage"); setLobola("full"); setOnBehalf(null); setHouseId(null); setHouseLabel(""); };
  const canSave = a && b && a !== b && (utype !== "ukungena" || !!onBehalf);
  const save = () => {
    if (!canSave) return;
    store.addUnion({
      partnerAId: a as string,
      partnerBId: b as string,
      type: utype,
      lobolaStatus: lobola,
      onBehalfOfPersonId: utype === "ukungena" ? onBehalf : undefined,
      houseId: houseId ?? undefined,
    });
    reset();
  };

  return (
    <Sheet visible={visible} title="Unions" onClose={() => { reset(); onClose(); }}>
      {unions.length > 0 && (
        <>
          <Text style={styles.label}>Recorded unions</Text>
          {unions.map((u) => (
            <Text key={u.id} style={[type.body, { marginBottom: space.xs }]}>• {unionLabel(store, u)}</Text>
          ))}
        </>
      )}

      <Text style={[styles.label, { marginTop: space.lg }]}>New union — partner A</Text>
      <PeopleChips people={people} selected={a} onSelect={setA} />
      <Text style={styles.label}>Partner B</Text>
      <PeopleChips people={people} selected={b} onSelect={setB} exclude={a} />

      <Text style={styles.label}>Type</Text>
      <View style={styles.chips}>
        {UNION_TYPES.map((t) => <Chip key={t} label={t} selected={utype === t} onPress={() => setUtype(t)} />)}
      </View>

      <Text style={styles.label}>Lobola (bridewealth)</Text>
      <View style={styles.chips}>
        {LOBOLA.map((l) => <Chip key={l} label={l} selected={lobola === l} onPress={() => setLobola(l)} />)}
      </View>

      {utype === "ukungena" && (
        <>
          <Text style={styles.label}>On behalf of (deceased husband)</Text>
          <PeopleChips people={people} selected={onBehalf} onSelect={setOnBehalf} />
          <MutedText>Levirate: children are regarded as this person's, so the clan follows their line — not the biological father's.</MutedText>
        </>
      )}

      <Text style={styles.label}>House (izindlu, optional)</Text>
      <View style={styles.chips}>
        <Chip label="None" selected={houseId === null} onPress={() => setHouseId(null)} />
        {houses.map((h) => <Chip key={h.id} label={h.label} selected={houseId === h.id} onPress={() => setHouseId(h.id)} />)}
      </View>
      <View style={styles.rowBtns}>
        <TextInput
          value={houseLabel}
          onChangeText={setHouseLabel}
          placeholder="New house (e.g. Great house)"
          placeholderTextColor={colors.muted}
          style={[styles.input, { flex: 1 }]}
        />
        <Pressable
          style={styles.ghostBtn}
          onPress={() => { const n = houseLabel.trim(); if (!n) return; const h = store.addHouse({ label: n }); setHouseId(h.id); setHouseLabel(""); }}
        >
          <Text style={styles.ghostBtnText}>Add house</Text>
        </Pressable>
      </View>
      <MutedText>Houses (izindlu) are branches of a polygamous family — each wife anchors a house. Optional; tag a union to its house.</MutedText>

      <Pressable style={[styles.primaryBtn, !canSave && styles.btnDisabled]} onPress={save} disabled={!canSave}>
        <Text style={styles.primaryBtnText}>Add union</Text>
      </Pressable>
      <MutedText>After creating a union, open a person and set which union they were born under — that's what drives their clan.</MutedText>
    </Sheet>
  );
}

function MatchesModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { store } = useKinship();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  if (!store) return null;

  const hyps = findDuplicates(store.listPeople(), { clanOf: (id) => clanValueOf(store, id) }).filter(
    (h) => !dismissed.has(h.aId + "|" + h.bId),
  );

  const richness = (id: string) =>
    store.getParentEdges(id).length +
    store.getChildEdges(id).length +
    (store.getPerson(id)?.places?.length ?? 0) +
    (store.getPerson(id)?.displayName ? 1 : 0);

  const merge = (aId: string, bId: string) => {
    const keep = richness(aId) >= richness(bId) ? aId : bId;
    const drop = keep === aId ? bId : aId;
    store.mergePersons(keep, drop);
  };
  const dismiss = (aId: string, bId: string) =>
    setDismissed((s) => new Set(s).add(aId + "|" + bId));

  return (
    <Sheet visible={visible} title="Possible duplicates" onClose={() => { setDismissed(new Set()); onClose(); }}>
      <MutedText>After a reunion quick-add the same person often gets entered twice. These are suggestions — you decide. Merging keeps the richer record and moves all links onto it.</MutedText>
      {hyps.length === 0 && <Text style={[type.body, { marginTop: space.md }]}>No likely duplicates right now.</Text>}
      {hyps.map((h) => {
        const a = store.getPerson(h.aId);
        const b = store.getPerson(h.bId);
        return (
          <View key={h.aId + h.bId} style={styles.matchCard}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={[type.body, { fontWeight: "600", flex: 1 }]}>{nameOf(a)}  ⇄  {nameOf(b)}</Text>
              <Badge label={`${Math.round(h.score * 100)}%`} tone="warn" />
            </View>
            <Text style={[type.muted, { marginTop: space.xs }]}>{h.reasons.join(" · ")}</Text>
            <View style={styles.rowBtns}>
              <Pressable style={styles.ghostBtn} onPress={() => dismiss(h.aId, h.bId)}>
                <Text style={styles.ghostBtnText}>Not a match</Text>
              </Pressable>
              <Pressable style={[styles.ghostBtn, styles.mergeBtn]} onPress={() => merge(h.aId, h.bId)}>
                <Text style={styles.mergeBtnText}>Merge</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
    </Sheet>
  );
}

function BulkAddModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { store } = useKinship();
  const [name, setName] = useState("");
  const [sex, setSex] = useState<Sex>("unknown");
  const [paste, setPaste] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  if (!store) return null;

  const addOne = () => {
    const n = name.trim();
    if (!n) return;
    store.addPerson({ displayName: n, sex });
    setAdded((a) => [n, ...a]);
    setName("");
  };
  const addAll = () => {
    const names = paste.split("\n").map((s) => s.trim()).filter(Boolean);
    names.forEach((n) => store.addPerson({ displayName: n, sex: "unknown" }));
    if (names.length) {
      setAdded((a) => [...names.slice().reverse(), ...a]);
      setPaste("");
    }
  };
  const close = () => { setName(""); setPaste(""); setAdded([]); onClose(); };

  return (
    <Sheet visible={visible} title="Reunion quick-add" onClose={close}>
      <MutedText>Add people fast at a gathering — just names now, link parents and unions later.</MutedText>

      <Text style={styles.label}>Quick add (type a name, hit return)</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        onSubmitEditing={addOne}
        blurOnSubmit={false}
        returnKeyType="next"
        placeholder="Name"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <View style={[styles.chips, { marginTop: space.sm }]}>
        {SEXES.map((s) => <Chip key={s} label={s} selected={sex === s} onPress={() => setSex(s)} />)}
      </View>
      <Pressable style={styles.primaryBtn} onPress={addOne}><Text style={styles.primaryBtnText}>Add & next</Text></Pressable>

      <Text style={styles.label}>Or paste a list (one name per line)</Text>
      <TextInput
        value={paste}
        onChangeText={setPaste}
        placeholder={"Gogo\nBaba\nThandeka\n…"}
        placeholderTextColor={colors.muted}
        multiline
        style={[styles.input, { minHeight: 110, textAlignVertical: "top" }]}
      />
      <Pressable style={styles.primaryBtn} onPress={addAll}><Text style={styles.primaryBtnText}>Add all</Text></Pressable>

      {added.length > 0 && (
        <>
          <Text style={styles.label}>Added this session ({added.length})</Text>
          {added.slice(0, 15).map((n, i) => (
            <Text key={i} style={type.body}>• {n}</Text>
          ))}
          {added.length > 15 && <MutedText>…and {added.length - 15} more.</MutedText>}
        </>
      )}
    </Sheet>
  );
}

function PersonDetailModal({ person, onClose }: { person?: Person; onClose: () => void }) {
  const { store } = useKinship();
  if (!store || !person) return null;

  const info = clanInfo(store, person.id);
  const parentEdges = store.getParentEdges(person.id).filter((e) => e.type === "genetic" || e.type === "lineage");
  const parentIds = new Set(parentEdges.map((e) => e.parentId));
  const candidates = store.listPeople().filter((p) => p.id !== person.id && !parentIds.has(p.id));
  const unions = store.listUnions();

  // Belonging layer: who raised this person (household), separate from descent.
  const rearingEdges = store.getParentEdges(person.id).filter((e) => e.type === "rearing");
  const rearingIds = new Set(rearingEdges.map((e) => e.parentId));
  const carerCandidates = store.listPeople().filter((p) => p.id !== person.id && !rearingIds.has(p.id));

  return (
    <Sheet visible={!!person} title={person.isPlaceholder ? "Unknown person" : nameOf(person)} onClose={onClose}>
      <View style={{ marginBottom: space.md }}>
        <Badge label={person.isPlaceholder ? "unknown" : info.label} tone={person.isPlaceholder ? "neutral" : info.tone} />
      </View>

      {person.isPlaceholder && <ResolvePlaceholder person={person} />}

      <Text style={styles.label}>Born under union</Text>
      <View style={styles.chips}>
        <Chip label="None" selected={!person.bornUnderUnionId} onPress={() => store.updatePerson(person.id, { bornUnderUnionId: null })} />
        {unions.map((u) => (
          <Chip
            key={u.id}
            label={unionLabel(store, u)}
            selected={person.bornUnderUnionId === u.id}
            onPress={() => store.updatePerson(person.id, { bornUnderUnionId: u.id })}
          />
        ))}
      </View>
      {unions.length === 0 && <MutedText>No unions yet — create one from the Unions button on the family screen.</MutedText>}

      <Text style={[styles.label, { marginTop: space.lg }]}>Parents (lineage)</Text>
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
          <Pressable key={p.id} style={styles.candidate} onPress={() => store.addParentEdge(p.id, person.id, "genetic")}>
            <Text style={type.body}>{nameOf(p)}</Text>
            <Text style={type.muted}>{p.sex} · tap to link</Text>
          </Pressable>
        ))
      )}
      <View style={styles.rowBtns}>
        <Pressable
          style={styles.ghostBtn}
          onPress={() => { const ph = store.addPerson({ sex: "male", isPlaceholder: true }); store.addParentEdge(ph.id, person.id, "genetic"); }}
        >
          <Text style={styles.ghostBtnText}>＋ Unknown father</Text>
        </Pressable>
        <Pressable
          style={styles.ghostBtn}
          onPress={() => { const ph = store.addPerson({ sex: "female", isPlaceholder: true }); store.addParentEdge(ph.id, person.id, "genetic"); }}
        >
          <Text style={styles.ghostBtnText}>＋ Unknown mother</Text>
        </Pressable>
      </View>

      <View style={styles.belongingBox}>
        <Text style={styles.label}>Raised by (household)</Text>
        {rearingEdges.length === 0 ? (
          <MutedText>No carers recorded. This is the lived family — the aunt, uncle or grandparent who raised someone.</MutedText>
        ) : (
          rearingEdges.map((e) => {
            const carer = store.getPerson(e.parentId);
            return (
              <Text key={e.parentId + e.type} style={type.body}>
                • {nameOf(carer)} <Text style={type.muted}>({carer?.sex}, raised them)</Text>
              </Text>
            );
          })
        )}

        <Text style={[styles.label, { marginTop: space.md }]}>Add a carer (raised them)</Text>
        {carerCandidates.length === 0 ? (
          <MutedText>Add more people first.</MutedText>
        ) : (
          carerCandidates.map((p) => (
            <Pressable key={p.id} style={styles.candidate} onPress={() => store.addParentEdge(p.id, person.id, "rearing")}>
              <Text style={type.body}>{nameOf(p)}</Text>
              <Text style={type.muted}>{p.sex} · tap to link</Text>
            </Pressable>
          ))
        )}
      </View>

      <MutedText>
        Who raised someone shapes belonging — in the family view they're simply "family" — but it never changes the clan, which is read up the lineage (descent) from the born-under union. That's the point: carry one clan, live inside another.
      </MutedText>

      <PlacesSection person={person} />

      <View style={styles.privacyBox}>
        <Text style={[styles.label, { marginTop: 0 }]}>Status</Text>
        <View style={styles.chips}>
          <Chip label="Living" selected={!person.deceased} onPress={() => store.updatePerson(person.id, { deceased: false })} />
          <Chip label="Deceased" selected={!!person.deceased} onPress={() => store.updatePerson(person.id, { deceased: true })} />
        </View>

        {!person.deceased && !person.isPlaceholder && (
          <>
            <Text style={styles.label}>Consent (POPIA)</Text>
            {CONSENT_PURPOSES.map((purpose) => (
              <View key={purpose} style={{ marginBottom: space.sm }}>
                <Text style={type.muted}>{purposeLabel(purpose)}</Text>
                <View style={styles.chips}>
                  {CONSENT_STATES.map((st) => (
                    <Chip
                      key={st}
                      label={stateLabel(st)}
                      selected={store.consentState(person.id, purpose) === st}
                      onPress={() => store.setConsent(person.id, purpose, st)}
                    />
                  ))}
                </View>
              </View>
            ))}
            <MutedText>Living people are data subjects under POPIA. Discovery never surfaces someone who hasn't granted discovery consent.</MutedText>
          </>
        )}
      </View>
    </Sheet>
  );
}

function ResolvePlaceholder({ person }: { person: Person }) {
  const { store } = useKinship();
  const [name, setName] = useState("");
  const [sex, setSex] = useState<Sex>(person.sex);
  const [clan, setClan] = useState<string | null>(null);
  const clans = listClans().map((c) => c.clanName);
  if (!store) return null;

  const resolve = () => {
    store.updatePerson(person.id, {
      displayName: name.trim() || undefined,
      sex,
      isPlaceholder: false,
      assertedAffiliations: clan ? [{ kind: "clan", value: clan }] : undefined,
    });
  };

  const suggestions = resolvePlaceholder(person.id, store, { clanOf: (id) => clanValueOf(store, id) });

  return (
    <View style={styles.resolveBox}>
      {suggestions.length > 0 && (
        <View style={{ marginBottom: space.md }}>
          <Text style={[styles.label, { marginTop: 0 }]}>Could this be…?</Text>
          {suggestions.map((s) => {
            const cand = store.getPerson(s.candidateId);
            return (
              <View key={s.candidateId} style={styles.candidate}>
                <View style={{ flex: 1, paddingRight: space.sm }}>
                  <Text style={type.body}>{nameOf(cand)} <Text style={type.muted}>· {Math.round(s.score * 100)}%</Text></Text>
                  <Text style={type.muted}>{s.reasons.join(" · ")}</Text>
                </View>
                <Pressable style={styles.thisIsThem} onPress={() => store.mergePersons(s.candidateId, person.id)}>
                  <Text style={styles.mergeBtnText}>This is them</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      )}

      <Text style={[styles.label, { marginTop: 0 }]}>Resolve this unknown person</Text>
      <MutedText>Pick a suggestion above, or identify them here — the clan then flows to everyone below them.</MutedText>
      <TextInput value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.muted} style={styles.input} />
      <View style={[styles.chips, { marginTop: space.sm }]}>
        {SEXES.map((s) => <Chip key={s} label={s} selected={sex === s} onPress={() => setSex(s)} />)}
      </View>
      <Text style={styles.label}>Clan (if known)</Text>
      <View style={styles.chips}>
        <Chip label="Unknown" selected={clan === null} onPress={() => setClan(null)} />
        {clans.map((c) => <Chip key={c} label={c} selected={clan === c} onPress={() => setClan(c)} />)}
      </View>
      <Pressable style={styles.primaryBtn} onPress={resolve}><Text style={styles.primaryBtnText}>Mark as resolved</Text></Pressable>
    </View>
  );
}

function PlacesSection({ person }: { person: Person }) {
  const { store } = useKinship();
  const [label, setLabel] = useState("");
  const [country, setCountry] = useState("");
  const [current, setCurrent] = useState(false);
  if (!store) return null;

  const places = person.places ?? [];
  const add = () => {
    const l = label.trim();
    if (!l) return;
    store.addPlace(person.id, { label: l, country: country.trim() || undefined, current });
    setLabel("");
    setCountry("");
    setCurrent(false);
  };

  return (
    <View style={styles.placesBox}>
      <Text style={[styles.label, { marginTop: 0 }]}>Places</Text>
      {places.length === 0 ? (
        <MutedText>No places yet — where does this person live or come from?</MutedText>
      ) : (
        places.map((pl, i) => (
          <Text key={i} style={type.body}>
            📍 {pl.label}{pl.country ? `, ${pl.country}` : ""} {pl.current ? "· now" : ""}
          </Text>
        ))
      )}
      <TextInput value={label} onChangeText={setLabel} placeholder="Place (e.g. Mthatha)" placeholderTextColor={colors.muted} style={[styles.input, { marginTop: space.sm }]} />
      <TextInput value={country} onChangeText={setCountry} placeholder="Country (optional)" placeholderTextColor={colors.muted} style={[styles.input, { marginTop: space.sm }]} />
      <View style={[styles.chips, { marginTop: space.sm }]}>
        <Chip label={current ? "Lives here now ✓" : "Lives here now"} selected={current} onPress={() => setCurrent(!current)} />
      </View>
      <Pressable style={styles.primaryBtn} onPress={add}><Text style={styles.primaryBtnText}>Add place</Text></Pressable>
    </View>
  );
}

function PeopleChips({
  people,
  selected,
  onSelect,
  exclude,
}: {
  people: Person[];
  selected: string | null;
  onSelect: (id: string) => void;
  exclude?: string | null;
}) {
  const list = people.filter((p) => p.id !== exclude);
  if (list.length === 0) return <MutedText>Add people first.</MutedText>;
  return (
    <View style={styles.chips}>
      {list.map((p) => (
        <Chip key={p.id} label={nameOf(p)} selected={selected === p.id} onPress={() => onSelect(p.id)} />
      ))}
    </View>
  );
}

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
            <Pressable onPress={onClose} hitSlop={10}><Text style={styles.close}>Done</Text></Pressable>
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
  link: { color: colors.accent, fontWeight: "600" },
  linkAlert: { color: colors.caution, fontWeight: "700" },
  matchCard: {
    marginTop: space.md, backgroundColor: colors.surface, borderRadius: radius.md,
    padding: space.md, borderWidth: 1, borderColor: colors.line,
  },
  mergeBtn: { backgroundColor: colors.accent, borderColor: colors.accent },
  mergeBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  thisIsThem: {
    backgroundColor: colors.accent, borderRadius: radius.md,
    paddingVertical: space.sm, paddingHorizontal: space.md, alignSelf: "center",
  },
  card: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.lg, padding: space.lg, marginTop: space.md,
  },
  personRow: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: space.md, marginTop: space.sm,
  },
  fab: {
    position: "absolute", right: space.lg, bottom: space.lg, backgroundColor: colors.accent,
    borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.md, elevation: 3,
  },
  fabText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  label: { ...type.body, fontWeight: "600", marginTop: space.md, marginBottom: space.sm },
  input: {
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.md,
    paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: 16, color: colors.ink, backgroundColor: colors.surface,
  },
  chips: { flexDirection: "row", flexWrap: "wrap" },
  primaryBtn: { marginTop: space.xl, backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: space.md, alignItems: "center" },
  btnDisabled: { opacity: 0.4 },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  candidate: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: space.md, marginBottom: space.sm,
  },
  belongingBox: {
    marginTop: space.lg, backgroundColor: colors.accentSoft, borderRadius: radius.md,
    padding: space.md, borderWidth: 1, borderColor: colors.line,
  },
  resolveBox: {
    backgroundColor: colors.warnSoft, borderRadius: radius.md, padding: space.md,
    marginBottom: space.md, borderWidth: 1, borderColor: colors.line,
  },
  rowBtns: { flexDirection: "row", gap: space.sm, marginTop: space.sm },
  ghostBtn: {
    flex: 1, borderWidth: 1, borderColor: colors.accent, borderRadius: radius.md,
    paddingVertical: space.sm, alignItems: "center",
  },
  ghostBtnText: { color: colors.accent, fontWeight: "600", fontSize: 14 },
  privacyBox: {
    marginTop: space.lg, backgroundColor: colors.surface, borderRadius: radius.md,
    padding: space.md, borderWidth: 1, borderColor: colors.line,
  },
  consentBanner: {
    marginTop: space.md, backgroundColor: colors.warnSoft, borderRadius: radius.md,
    padding: space.md, borderWidth: 1, borderColor: colors.line,
  },
  placesBox: {
    marginTop: space.lg, backgroundColor: colors.surface, borderRadius: radius.md,
    padding: space.md, borderWidth: 1, borderColor: colors.line,
  },
  sheetBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.lg, maxHeight: "88%" },
  sheetHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: space.sm },
  close: { color: colors.accent, fontWeight: "700", fontSize: 15 },
});
