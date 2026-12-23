import { describe, it, expect } from "vitest";
import { InMemoryGraph } from "../src/graph";
import { computeAffiliations } from "../src/descentEngine";
import { zuluCulture } from "../src/cultures/zulu";
import { akanCulture } from "../src/cultures/akan";
import type { Affiliation } from "../src/types";

const clanOf = (affs: Affiliation[], kind = "clan") =>
  affs.find((a) => a.kind === kind);

describe("Zulu patrilineal descent", () => {
  it("A. inherits clan up the father's line", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "GF", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "GM", sex: "female" })
      .addUnion({ id: "u0", partnerAId: "GF", partnerBId: "GM", type: "marriage", lobolaStatus: "full" })
      .addPerson({ id: "F", sex: "male", bornUnderUnionId: "u0" })
      .addPerson({ id: "M", sex: "female" })
      .addUnion({ id: "u1", partnerAId: "F", partnerBId: "M", type: "marriage", lobolaStatus: "full" })
      .addPerson({ id: "C", sex: "male", bornUnderUnionId: "u1" })
      .addEdge("GF", "F", "genetic").addEdge("GM", "F", "genetic")
      .addEdge("F", "C", "genetic").addEdge("M", "C", "genetic");

    const c = clanOf(computeAffiliations("C", zuluCulture, g));
    expect(c?.value).toBe("Mdletshe");
    expect(c?.source).toBe("derived");
    expect(c?.provisional).toBe(false);
  });

  it("B. fostering: a rearing parent does NOT change descent clan", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "F", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "M", sex: "female" })
      .addUnion({ id: "u1", partnerAId: "F", partnerBId: "M", type: "marriage", lobolaStatus: "full" })
      .addPerson({ id: "C", sex: "male", bornUnderUnionId: "u1" })
      .addPerson({ id: "U", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Khumalo" }] })
      .addEdge("F", "C", "genetic").addEdge("M", "C", "genetic")
      .addEdge("U", "C", "rearing"); // uncle raised the child

    // Lives with Khumalo, but CARRIES Mdletshe. Descent reads lineage, not rearing.
    expect(clanOf(computeAffiliations("C", zuluCulture, g))?.value).toBe("Mdletshe");
  });

  it("C. remarriage: clan is immutable; half-siblings carry different clans", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "F", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "M", sex: "female" })
      .addUnion({ id: "u1", partnerAId: "F", partnerBId: "M", type: "marriage", lobolaStatus: "full", endReason: "death" })
      .addPerson({ id: "C", sex: "male", bornUnderUnionId: "u1" })
      .addPerson({ id: "S", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Ndlovu" }] })
      .addUnion({ id: "u2", partnerAId: "S", partnerBId: "M", type: "marriage", lobolaStatus: "full" })
      .addPerson({ id: "H", sex: "male", bornUnderUnionId: "u2" })
      .addEdge("F", "C", "genetic").addEdge("M", "C", "genetic")
      .addEdge("S", "H", "genetic").addEdge("M", "H", "genetic")
      .addEdge("S", "C", "rearing"); // stepfather raises C

    expect(clanOf(computeAffiliations("C", zuluCulture, g))?.value).toBe("Mdletshe");
    expect(clanOf(computeAffiliations("H", zuluCulture, g))?.value).toBe("Ndlovu");
  });

  it("D. levirate (ukungena): clan follows the deceased husband, not the genitor", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "HD", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] }) // deceased husband
      .addPerson({ id: "W", sex: "female" })
      .addPerson({ id: "B", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Ngcobo" }] }) // brother = genitor
      .addUnion({ id: "uL", partnerAId: "B", partnerBId: "W", type: "ukungena", lobolaStatus: "full", onBehalfOfPersonId: "HD" })
      .addPerson({ id: "C", sex: "male", bornUnderUnionId: "uL" })
      .addEdge("B", "C", "genetic").addEdge("W", "C", "genetic");

    const c = clanOf(computeAffiliations("C", zuluCulture, g));
    expect(c?.value).toBe("Mdletshe"); // the deceased's line
    expect(c?.value).not.toBe("Ngcobo"); // not the biological genitor's
  });

  it("E. unknown parent: resolves to a provisional, unresolved clan (not a crash)", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "P", sex: "male", isPlaceholder: true }) // unknown father stub
      .addPerson({ id: "M", sex: "female" })
      .addPerson({ id: "C", sex: "male" })
      .addEdge("P", "C", "genetic").addEdge("M", "C", "genetic");

    const c = clanOf(computeAffiliations("C", zuluCulture, g));
    expect(c?.value).toBeNull();
    expect(c?.source).toBe("unresolved");
    expect(c?.provisional).toBe(true);
  });

  it("F. no lobola: inherits but flags the clan as provisional", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "F", sex: "male", assertedAffiliations: [{ kind: "clan", value: "Mdletshe" }] })
      .addPerson({ id: "M", sex: "female" })
      .addUnion({ id: "u1", partnerAId: "F", partnerBId: "M", type: "cohabitation", lobolaStatus: "none" })
      .addPerson({ id: "C", sex: "male", bornUnderUnionId: "u1" })
      .addEdge("F", "C", "genetic").addEdge("M", "C", "genetic");

    const c = clanOf(computeAffiliations("C", zuluCulture, g));
    expect(c?.value).toBe("Mdletshe");
    expect(c?.provisional).toBe(true);
  });
});

describe("Akan — proves the engine is pluggable (ADR-0002)", () => {
  it("G. matrilineal abusua + patrilineal ntoro, both resolved as a set", () => {
    const g = new InMemoryGraph()
      .addPerson({ id: "Ma", sex: "female", assertedAffiliations: [{ kind: "abusua", value: "Oyoko" }] })
      .addPerson({ id: "Pa", sex: "male", assertedAffiliations: [{ kind: "ntoro", value: "Bosompra" }] })
      .addPerson({ id: "C", sex: "female" })
      .addEdge("Ma", "C", "genetic").addEdge("Pa", "C", "genetic");

    const affs = computeAffiliations("C", akanCulture, g);
    expect(clanOf(affs, "abusua")?.value).toBe("Oyoko"); // from mother
    expect(clanOf(affs, "ntoro")?.value).toBe("Bosompra"); // from father
  });
});
