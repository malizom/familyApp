import type {
  GraphStore,
  Person,
  ParentChildEdge,
  Union,
  EdgeType,
  ConfirmationState,
} from "@familyapp/descent-engine";
import { genId } from "./ids";

export interface House {
  id: string;
  label: string;
  rank?: string; // e.g. great house / right-hand house (izindlu)
}

export interface KinshipSnapshot {
  version: 1;
  people: Person[];
  unions: Union[];
  edges: ParentChildEdge[];
  houses: House[];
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
