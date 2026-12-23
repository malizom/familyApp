import { describe, it, expect } from "vitest";
import { KinshipStore } from "../src/index";

describe("mergePersons", () => {
  it("reassigns references from the dropped person and removes it", () => {
    const store = new KinshipStore();
    const keep = store.addPerson({ sex: "male", displayName: "Mandla" });
    const drop = store.addPerson({ sex: "male", displayName: "Mandla" });
    const child = store.addPerson({ sex: "female", displayName: "Child" });

    // The duplicate (drop) is the one linked to the child + has a place.
    store.addParentEdge(drop.id, child.id, "genetic");
    store.addPlace(drop.id, { label: "Durban", country: "South Africa" });

    const merged = store.mergePersons(keep.id, drop.id);

    expect(store.getPerson(drop.id)).toBeUndefined();
    expect(store.listPeople()).toHaveLength(2); // keep + child
    // child's parent edge now points to keep
    const parents = store.getParentEdges(child.id).map((e) => e.parentId);
    expect(parents).toContain(keep.id);
    expect(parents).not.toContain(drop.id);
    // place folded into keep
    expect(merged?.places?.some((p) => p.label === "Durban")).toBe(true);
  });

  it("carries a union reference and consent over to the kept person", () => {
    const store = new KinshipStore();
    const keep = store.addPerson({ sex: "male", displayName: "Sipho" });
    const drop = store.addPerson({ sex: "male", displayName: "Sipho" });
    const spouse = store.addPerson({ sex: "female", displayName: "Nomsa" });
    const u = store.addUnion({ partnerAId: drop.id, partnerBId: spouse.id, type: "marriage", lobolaStatus: "full" });
    store.setConsent(drop.id, "discovery", "granted");

    store.mergePersons(keep.id, drop.id);

    expect(store.getUnion(u.id)?.partnerAId).toBe(keep.id);
    expect(store.consentState(keep.id, "discovery")).toBe("granted");
  });
});
