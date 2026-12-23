import { describe, it, expect } from "vitest";
import { InMemoryGraph } from "../src/graph";
import { clanPairAdvisory } from "../src/clanPairAdvisory";
import { zuluCulture } from "../src/cultures/zulu";
import { akanCulture } from "../src/cultures/akan";

describe("clan-pair advisory (ADR-0003)", () => {
  it("flags two people who share a clan", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "A", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "B", sex: "female", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] });

    const r = clanPairAdvisory("A", "B", zuluCulture, g);
    expect(r.shareClan).toBe(true);
    expect(r.sharedKinds).toEqual([{ kind: "clan", value: "Mdletshe" }]);
    expect(r.message).toMatch(/may not marry/i);
  });

  it("clears two people with different clans", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "A", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "B", sex: "female", assertedAffiliations: [{ kind: "clan", value: "Ndlovu" }] });

    expect(clanPairAdvisory("A", "B", zuluCulture, g).shareClan).toBe(false);
  });

  it("ignores rearing/household — reads descent only", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "A", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "B", sex: "female", assertedAffiliations: [{ kind: "clan", value: "Ndlovu" }] })
      // A and B were raised in the same household (rearing by the same guardian):
      .addPerson({ id: "G", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Zungu" }] })
      .addEdge("G", "A", "rearing").addEdge("G", "B", "rearing");

    // Same home, but different descent clans => not clan-kin.
    expect(clanPairAdvisory("A", "B", zuluCulture, g).shareClan).toBe(false);
  });

  it("marks the result provisional when a clan is unknown", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "A", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "B", sex: "male" }); // no clan, no parents -> unresolved

    const r = clanPairAdvisory("A", "B", zuluCulture, g);
    expect(r.provisional).toBe(true);
    expect(r.message).toMatch(/caution/i);
  });

  it("Akan: the taboo is on the matriclan (abusua), not ntoro", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "A", sex: "male", assertedAffiliations: [{ kind: "abusua", value: "Oyoko" }, { kind: "ntoro", value: "Bosompra" }] })
      .addPerson({ id: "B", sex: "female", assertedAffiliations: [{ kind: "abusua", value: "Asona" }, { kind: "ntoro", value: "Bosompra" }] });

    // Shared ntoro must NOT trigger the marriage taboo; only abusua does.
    expect(clanPairAdvisory("A", "B", akanCulture, g).shareClan).toBe(false);
  });
});
