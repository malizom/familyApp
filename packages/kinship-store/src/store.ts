import type {
  GraphStore,
  Person,
  ParentChildEdge,
  Union,
  EdgeType,
  ConfirmationState,
  Place,
} from "@familyapp/descent-engine";
import { genId } from "./ids";

export interface House {
  id: string;
  label: string;
  rank?: string; // e.g. great house / right-hand house (izindlu)
}

/** POPIA: what a living person's data may be used for. */
export type ConsentPurpose = "tree_inclusion" | "discovery";
export type ConsentState = "not_asked" | "granted" | "declined";
export const CONSENT_PURPOSES: ConsentPurpose[] = ["tree_inclusion", "discovery"];

export interface Consent {
  personId: string;
  purpose: ConsentPurpose;
  state: ConsentState;
  capturedAt: string; // ISO timestamp
  note?: string;
}

export interface KinshipSnapshot {
  version: 1;
  people: Person[];
  unions: Union[];
  edges: ParentChildEdge[];
  houses: House[];
  consents: Consent[];
}

export type Unsubscribe = () => void;

/**
 * The offline kinship graph. Implements the engine's `GraphStore` (so
 * `computeAffiliations` reads directly from it) and adds mutation + query +
 * (de)serialisation. Pure and in-memory; persistence is a separate port
 * (see PersistenceAdapter) so the same store works in tests, on-device with
 * AsyncStorage/SQLite, and later against sync.
 */
export class KinshipStore implements GraphStore {
  private people = new Map<string, Person>();
  private unions = new Map<string, Union>();
  private houses = new Map<string, House>();
  private consents = new Map<string, Consent>(); // keyed by `${personId}::${purpose}`
  private edges: ParentChildEdge[] = [];
  private listeners = new Set<() => void>();

  // ---- GraphStore (read side the engine needs) ----
  getPerson(id: string): Person | undefined {
    return this.people.get(id);
  }
  getUnion(id: string): Union | undefined {
    return this.unions.get(id);
  }
  getParentEdges(childId: string): ParentChildEdge[] {
    return this.edges.filter((e) => e.childId === childId);
  }

  // ---- Queries ----
  listPeople(): Person[] {
    return [...this.people.values()];
  }
  listUnions(): Union[] {
    return [...this.unions.values()];
  }
  getHouse(id: string): House | undefined {
    return this.houses.get(id);
  }
  listHouses(): House[] {
    return [...this.houses.values()];
  }

  // ---- POPIA consent ----
  private consentKey(personId: string, purpose: ConsentPurpose): string {
    return `${personId}::${purpose}`;
  }
  getConsent(personId: string, purpose: ConsentPurpose): Consent | undefined {
    return this.consents.get(this.consentKey(personId, purpose));
  }
  /** The recorded state, or "not_asked" when nothing is on file. */
  consentState(personId: string, purpose: ConsentPurpose): ConsentState {
    return this.getConsent(personId, purpose)?.state ?? "not_asked";
  }
  setConsent(personId: string, purpose: ConsentPurpose, state: ConsentState, note?: string): Consent {
    const consent: Consent = { personId, purpose, state, note, capturedAt: new Date().toISOString() };
    this.consents.set(this.consentKey(personId, purpose), consent);
    this.notify();
    return consent;
  }
  listConsents(): Consent[] {
    return [...this.consents.values()];
  }
  /** Living people who have not granted consent for a purpose (the gate discovery will use). */
  livingWithoutConsent(purpose: ConsentPurpose): Person[] {
    return this.listPeople().filter(
      (p) => !p.deceased && !p.isPlaceholder && this.consentState(p.id, purpose) !== "granted",
    );
  }
  /** Edges where personId is the parent. */
  getChildEdges(parentId: string): ParentChildEdge[] {
    return this.edges.filter((e) => e.parentId === parentId);
  }

  // ---- Mutations ----
  addPerson(input: Omit<Person, "id"> & { id?: string }): Person {
    const person: Person = { ...input, id: input.id ?? genId("per") };
    this.people.set(person.id, person);
    this.notify();
    return person;
  }

  updatePerson(id: string, patch: Partial<Omit<Person, "id">>): Person | undefined {
    const existing = this.people.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...patch, id };
    this.people.set(id, updated);
    this.notify();
    return updated;
  }

  /** Append a place to a person (diaspora map). */
  addPlace(personId: string, place: Place): Person | undefined {
    const existing = this.people.get(personId);
    if (!existing) return undefined;
    const updated = { ...existing, places: [...(existing.places ?? []), place] };
    this.people.set(personId, updated);
    this.notify();
    return updated;
  }

  /**
   * Merge two people into `keepId`, reassigning every reference (edges, unions,
   * consents) and folding in the other's fields, then removing it. This is what
   * confirming a duplicate match does — a human decision, never automatic.
   */
  mergePersons(keepId: string, dropId: string): Person | undefined {
    if (keepId === dropId) return this.people.get(keepId);
    const keep = this.people.get(keepId);
    const drop = this.people.get(dropId);
    if (!keep || !drop) return keep;

    const merged: Person = {
      ...keep,
      displayName: keep.displayName ?? drop.displayName,
      sex: keep.sex !== "unknown" ? keep.sex : drop.sex,
      deceased: keep.deceased ?? drop.deceased,
      isPlaceholder: false,
      bornUnderUnionId: keep.bornUnderUnionId ?? drop.bornUnderUnionId,
      assertedAffiliations: keep.assertedAffiliations ?? drop.assertedAffiliations,
      places: [...(keep.places ?? []), ...(drop.places ?? [])],
    };
    this.people.set(keepId, merged);
    this.people.delete(dropId);

    // Reassign edges; drop self-edges and duplicates.
    const seen = new Set<string>();
    this.edges = this.edges
      .map((e) => ({
        parentId: e.parentId === dropId ? keepId : e.parentId,
        childId: e.childId === dropId ? keepId : e.childId,
        type: e.type,
        confirmationState: e.confirmationState,
      }))
      .filter((e) => e.parentId !== e.childId)
      .filter((e) => {
        const k = `${e.parentId}|${e.childId}|${e.type}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });

    // Reassign union references.
    for (const [id, u] of this.unions) {
      this.unions.set(id, {
        ...u,
        partnerAId: u.partnerAId === dropId ? keepId : u.partnerAId,
        partnerBId: u.partnerBId === dropId ? keepId : u.partnerBId,
        onBehalfOfPersonId: u.onBehalfOfPersonId === dropId ? keepId : u.onBehalfOfPersonId,
      });
    }

    // Carry over consents (keep's own take precedence).
    for (const purpose of CONSENT_PURPOSES) {
      const dropKey = this.consentKey(dropId, purpose);
      const dc = this.consents.get(dropKey);
      if (dc) {
        const keepKey = this.consentKey(keepId, purpose);
        if (!this.consents.has(keepKey)) this.consents.set(keepKey, { ...dc, personId: keepId });
        this.consents.delete(dropKey);
      }
    }

    this.notify();
    return merged;
  }

  addUnion(input: Omit<Union, "id"> & { id?: string }): Union {
    const union: Union = { ...input, id: input.id ?? genId("uni") };
    this.unions.set(union.id, union);
    this.notify();
    return union;
  }

  addHouse(input: Omit<House, "id"> & { id?: string }): House {
    const house: House = { ...input, id: input.id ?? genId("hou") };
    this.houses.set(house.id, house);
    this.notify();
    return house;
  }

  /** Add a typed parent→child edge; idempotent for the same triple. */
  addParentEdge(
    parentId: string,
    childId: string,
    type: EdgeType,
    confirmationState: ConfirmationState = "user_confirmed",
  ): ParentChildEdge {
    const existing = this.edges.find(
      (e) => e.parentId === parentId && e.childId === childId && e.type === type,
    );
    if (existing) return existing;
    const edge: ParentChildEdge = { parentId, childId, type, confirmationState };
    this.edges.push(edge);
    this.notify();
    return edge;
  }

  // ---- Change notification (drives UI re-render + autosave) ----
  subscribe(fn: () => void): Unsubscribe {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private notify(): void {
    for (const fn of this.listeners) fn();
  }

  // ---- Serialisation (for the persistence port) ----
  toSnapshot(): KinshipSnapshot {
    return {
      version: 1,
      people: this.listPeople(),
      unions: this.listUnions(),
      houses: this.listHouses(),
      consents: this.listConsents(),
      edges: [...this.edges],
    };
  }
  toJSON(): string {
    return JSON.stringify(this.toSnapshot());
  }

  loadSnapshot(snap: KinshipSnapshot): void {
    this.people = new Map(snap.people.map((p) => [p.id, p]));
    this.unions = new Map(snap.unions.map((u) => [u.id, u]));
    this.houses = new Map((snap.houses ?? []).map((h) => [h.id, h]));
    this.consents = new Map(
      (snap.consents ?? []).map((c) => [`${c.personId}::${c.purpose}`, c]),
    );
    this.edges = [...snap.edges];
    this.notify();
  }

  static fromSnapshot(snap: KinshipSnapshot): KinshipStore {
    const s = new KinshipStore();
    s.loadSnapshot(snap);
    return s;
  }
  static fromJSON(json: string): KinshipStore {
    return KinshipStore.fromSnapshot(JSON.parse(json) as KinshipSnapshot);
  }
}

/**
 * Persistence port. The store itself never touches storage; an adapter does.
 * In-memory for tests; AsyncStorage/SQLite on-device; later, sync.
 */
export interface PersistenceAdapter {
  load(): Promise<string | null>;
  save(json: string): Promise<void>;
}

export class InMemoryPersistence implements PersistenceAdapter {
  private data: string | null = null;
  async load(): Promise<string | null> {
    return this.data;
  }
  async save(json: string): Promise<void> {
    this.data = json;
  }
}

/**
 * Load a store from an adapter (empty if nothing saved) and autosave on every
 * change. Returns the store and an unsubscribe for the autosave listener.
 */
export async function openPersistentStore(
  adapter: PersistenceAdapter,
): Promise<{ store: KinshipStore; stop: Unsubscribe }> {
  const json = await adapter.load();
  const store = json ? KinshipStore.fromJSON(json) : new KinshipStore();
  const stop = store.subscribe(() => {
    void adapter.save(store.toJSON());
  });
  return { store, stop };
}
