import { describe, it, expect } from "vitest";
import { KinshipStore } from "@familyapp/kinship-store";
import { resolvePlaceholder } from "../src/index";

describe("resolvePlaceholder (unknown-parent resolution)", () => {
  it("suggests the mother's union partner as the unknown father", () => {
    const store = new KinshipStore();
    const mother = store.addPerson({ sex: "female", displayName: "Nomsa" });
    const realFather = store.addPerson({ sex: "male", displayName: "Themba" });
    store.addUnion({ partnerAId: realFather.id, partnerBId: mother.id, type: "marriage", lobolaStatus: "full" });

    const child = store.addPerson({ sex: "male", displayName: "Child" });
    const unknownFather = store.addPerson({ sex: "male", isPlaceholder: true });
    store.addParentEdge(mother.id, child.id, "genetic");
    store.addParentEdge(unknownFather.id, child.id, "genetic");

    const hyps = resolvePlaceholder(unknownFather.id, store);
    expect(hyps[0]?.candidateId).toBe(realFather.id);
    expect(hyps[0]?.reasons.join(" ")).toMatch(/in a union with Nomsa/);
  });

  it("suggests the co-parent of a sibling", () => {
    const store = new KinshipStore();
    const mother = store.addPerson({ sex: "female", displayName: "Nomsa" });
    const realFather = store.addPerson({ sex: "male", displayName: "Themba" });
    // existing sibling co-parented by mother + realFather (no union recorded)
    const sibling = store.addPerson({ sex: "female", displayName: "Sibling" });
    store.addParentEdge(mother.id, sibling.id, "genetic");
    store.addParentEdge(realFather.id, sibling.id, "genetic");
    // new child with unknown father
    const child = store.addPerson({ sex: "male", displayName: "Child" });
    const unknownFather = store.addPerson({ sex: "male", isPlaceholder: true });
    store.addParentEdge(mother.id, child.id, "genetic");
    store.addParentEdge(unknownFather.id, child.id, "genetic");

    const hyps = resolvePlaceholder(unknownFather.id, store);
    expect(hyps.map((h) => h.candidateId)).toContain(realFather.id);
    expect(hyps.find((h) => h.candidateId === realFather.id)?.reasons.join(" ")).toMatch(/another child/);
  });

  it("does not suggest someone of the wrong sex", () => {
    const store = new KinshipStore();
    const mother = store.addPerson({ sex: "female", displayName: "Nomsa" });
    const aunt = store.addPerson({ sex: "female", displayName: "Aunt" });
    store.addUnion({ partnerAId: aunt.id, partnerBId: mother.id, type: "cohabitation", lobolaStatus: "none" });
    const child = store.addPerson({ sex: "male", displayName: "Child" });
    const unknownFather = store.addPerson({ sex: "male", isPlaceholder: true });
    store.addParentEdge(mother.id, child.id, "genetic");
    store.addParentEdge(unknownFather.id, child.id, "genetic");

    expect(resolvePlaceholder(unknownFather.id, store)).toHaveLength(0);
  });

  it("returns nothing when there is no signal", () => {
    const store = new KinshipStore();
    const mother = store.addPerson({ sex: "female", displayName: "Nomsa" });
    store.addPerson({ sex: "male", displayName: "Unrelated man" });
    const child = store.addPerson({ sex: "male", displayName: "Child" });
    const unknownFather = store.addPerson({ sex: "male", isPlaceholder: true });
    store.addParentEdge(mother.id, child.id, "genetic");
    store.addParentEdge(unknownFather.id, child.id, "genetic");

    expect(resolvePlaceholder(unknownFather.id, store)).toHaveLength(0);
  });
});
