import { describe, it, expect } from "vitest";
import { computeAffiliations, zuluCulture } from "@familyapp/descent-engine";
import {
  KinshipStore,
  InMemoryPersistence,
  openPersistentStore,
} from "../src/index";

const clanValue = (store: KinshipStore, personId: string) =>
  computeAffiliations(personId, zuluCulture, store).find((a) => a.kind === "clan")?.value;

function buildThreeGenerations() {
  const store = new KinshipStore();
  const gf = store.addPerson({ sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] });
  const f = store.addPerson({ sex: "male" });
  const c = store.addPerson({ sex: "male" });
  store.addParentEdge(gf.id, f.id, "genetic");
  store.addParentEdge(f.id, c.id, "genetic");
  return { store, gf, f, c };
}

describe("KinshipStore as the engine's GraphStore", () => {
  it("the engine computes descent by reading the store", () => {
    const { store, c } = buildThreeGenerations();
    expect(clanValue(store, c.id)).toBe("Mdletshe"); // inherited up the father line
  });

  it("lists people and generates ids", () => {
    const { store } = buildThreeGenerations();
    expect(store.listPeople()).toHaveLength(3);
    expect(store.listPeople().every((p) => typeof p.id === "string" && p.id.length > 0)).toBe(true);
  });

  it("addParentEdge is idempotent for the same triple", () => {
    const store = new KinshipStore();
    const a = store.addPerson({ sex: "male" });
    const b = store.addPerson({ sex: "male" });
    store.addParentEdge(a.id, b.id, "genetic");
    store.addParentEdge(a.id, b.id, "genetic");
    expect(store.getParentEdges(b.id)).toHaveLength(1);
  });

  it("updatePerson patches fields", () => {
    const store = new KinshipStore();
    const p = store.addPerson({ sex: "unknown" });
    store.updatePerson(p.id, { assertedAffiliations: [{ kind: "clan", value: "Zulu" }] });
    expect(clanValue(store, p.id)).toBe("Zulu");
  });
});

describe("serialisation", () => {
  it("round-trips through JSON and still computes descent", () => {
    const { store, c } = buildThreeGenerations();
    const restored = KinshipStore.fromJSON(store.toJSON());
    expect(restored.listPeople()).toHaveLength(3);
    expect(clanValue(restored, c.id)).toBe("Mdletshe");
  });
});

describe("persistence port", () => {
  it("loads an existing snapshot from the adapter", async () => {
    const adapter = new InMemoryPersistence();
    const { store } = buildThreeGenerations();
    await adapter.save(store.toJSON());

    const { store: reopened } = await openPersistentStore(adapter);
    expect(reopened.listPeople()).toHaveLength(3);
  });

  it("autosaves on change", async () => {
    const adapter = new InMemoryPersistence();
    const { store } = await openPersistentStore(adapter);
    store.addPerson({ sex: "female", assertedAffiliations: [{ kind: "clan", value: "Ndlovu" }] });
    await new Promise((r) => setTimeout(r, 0)); // let the async save flush

    const saved = await adapter.load();
    expect(saved).not.toBeNull();
    expect(JSON.parse(saved as string).people).toHaveLength(1);
  });
});
