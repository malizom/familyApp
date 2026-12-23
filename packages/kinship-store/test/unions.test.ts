import { describe, it, expect } from "vitest";
import { computeAffiliations, zuluCulture } from "@familyapp/descent-engine";
import { KinshipStore } from "../src/index";

const clan = (store: KinshipStore, id: string) =>
  computeAffiliations(id, zuluCulture, store).find((a) => a.kind === "clan")?.value;

describe("union-driven descent, built through the store (capture path)", () => {
  it("levirate (ukungena): child takes the deceased husband's clan, not the genitor's", () => {
    const store = new KinshipStore();
    const hd = store.addPerson({ sex: "male", displayName: "Deceased husband", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] });
    const w = store.addPerson({ sex: "female", displayName: "Widow" });
    const b = store.addPerson({ sex: "male", displayName: "Brother (genitor)", assertedAffiliations: [{ kind: "clan", value: "Ngcobo" }] });

    const union = store.addUnion({
      partnerAId: b.id,
      partnerBId: w.id,
      type: "ukungena",
      lobolaStatus: "full",
      onBehalfOfPersonId: hd.id,
    });

    const c = store.addPerson({ sex: "male", displayName: "Child", bornUnderUnionId: union.id });
    store.addParentEdge(b.id, c.id, "genetic");
    store.addParentEdge(w.id, c.id, "genetic");

    expect(clan(store, c.id)).toBe("Mdletshe");
    expect(clan(store, c.id)).not.toBe("Ngcobo");
  });

  it("remarriage: half-siblings in one household carry different clans", () => {
    const store = new KinshipStore();
    const f = store.addPerson({ sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] });
    const m = store.addPerson({ sex: "female" });
    const s = store.addPerson({ sex: "male", assertedAffiliations: [{ kind: "clan", value: "Ndlovu" }] });

    const u1 = store.addUnion({ partnerAId: f.id, partnerBId: m.id, type: "marriage", lobolaStatus: "full", endReason: "death" });
    const u2 = store.addUnion({ partnerAId: s.id, partnerBId: m.id, type: "marriage", lobolaStatus: "full" });

    const c = store.addPerson({ sex: "male", bornUnderUnionId: u1.id });
    const h = store.addPerson({ sex: "male", bornUnderUnionId: u2.id });
    store.addParentEdge(f.id, c.id, "genetic");
    store.addParentEdge(m.id, c.id, "genetic");
    store.addParentEdge(s.id, h.id, "genetic");
    store.addParentEdge(m.id, h.id, "genetic");
    store.addParentEdge(s.id, c.id, "rearing"); // stepfather raises C

    expect(clan(store, c.id)).toBe("Mdletshe"); // anchored to the first union
    expect(clan(store, h.id)).toBe("Ndlovu");
  });
});
