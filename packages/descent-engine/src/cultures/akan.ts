import type { CultureConfig, GraphStore, LineageParentPick } from "../types";
import { biologicalParentOfSex } from "../graph";

/**
 * Akan: matrilineal clan (abusua) through the mother, PLUS a patrilineal
 * spiritual line (ntoro) through the father — two streams at once.
 *
 * This config exists in v1 only to prove the engine is genuinely pluggable
 * (ADR-0002): it inverts Zulu's descent direction and returns a *set* of
 * affiliations, with no change to the engine itself. Not shipped in the Zulu
 * MVP; kept for tests and future culture libraries.
 */
function pickMother(personId: string, graph: GraphStore): LineageParentPick {
  const mother = biologicalParentOfSex(personId, "female", graph);
  return mother
    ? { parentId: mother, provisional: false }
    : { parentId: null, provisional: true, note: "maternal lineage unknown" };
}

function pickFather(personId: string, graph: GraphStore): LineageParentPick {
  const father = biologicalParentOfSex(personId, "male", graph);
  return father
    ? { parentId: father, provisional: false }
    : { parentId: null, provisional: true, note: "paternal (ntoro) line unknown" };
}

export const akanCulture: CultureConfig = {
  id: "akan",
  descentDirection: "matrilineal",
  exogamousKinds: ["abusua"], // the marriage taboo is on the matriclan
  streams: [
    { kind: "abusua", pickParent: pickMother },
    { kind: "ntoro", pickParent: pickFather },
  ],
};
