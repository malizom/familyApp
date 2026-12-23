import { describe, it, expect } from "vitest";
import { KinshipStore } from "../src/index";

describe("houses (izindlu) + confirmation state", () => {
  it("creates houses and tags a union with one", () => {
    const store = new KinshipStore();
    const great = store.addHouse({ label: "Great house", rank: "great" });
    const a = store.addPerson({ sex: "male" });
    const b = store.addPerson({ sex: "female" });
    const union = store.addUnion({ partnerAId: a.id, partnerBId: b.id, type: "marriage", lobolaStatus: "full", houseId: great.id });

    expect(store.listHouses()).toHaveLength(1);
    expect(store.getHouse(great.id)?.label).toBe("Great house");
    expect(store.getUnion(union.id)?.houseId).toBe(great.id);
  });

  it("defaults new edges to user_confirmed and survives a round-trip", () => {
    const store = new KinshipStore();
    const p = store.addPerson({ sex: "male" });
    const c = store.addPerson({ sex: "male" });
    const edge = store.addParentEdge(p.id, c.id, "genetic");
    expect(edge.confirmationState).toBe("user_confirmed");

    store.addHouse({ label: "Right-hand house" });
    const restored = KinshipStore.fromJSON(store.toJSON());
    expect(restored.listHouses()).toHaveLength(1);
    expect(restored.getParentEdges(c.id)[0].confirmationState).toBe("user_confirmed");
  });
});
