import { describe, it, expect } from "vitest";
import { KinshipStore } from "../src/index";

describe("places (diaspora map)", () => {
  it("adds places to a person and survives a round-trip", () => {
    const store = new KinshipStore();
    const p = store.addPerson({ sex: "female", displayName: "Thandeka" });
    store.addPlace(p.id, { label: "Cape Town", country: "South Africa", current: true });
    store.addPlace(p.id, { label: "Mthatha", country: "South Africa" });

    expect(store.getPerson(p.id)?.places).toHaveLength(2);

    const restored = KinshipStore.fromJSON(store.toJSON());
    expect(restored.getPerson(p.id)?.places?.[0].label).toBe("Cape Town");
    expect(restored.getPerson(p.id)?.places?.[0].current).toBe(true);
  });
});
