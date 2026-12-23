import type { CultureConfig, GraphStore, LineageParentPick } from "../types";
import { biologicalParentOfSex, unionPartnerOfSex } from "../graph";

/**
 * Zulu: patrilineal. Clan (isibongo) follows the father's line.
 *
 * The clan-conferring father is chosen from the union the child was born
 * under, modulated by bridewealth (lobola) and levirate (ukungena):
 *  - ukungena  -> the person the union is "on behalf of" (the deceased
 *                 husband); children are regarded as his.
 *  - lobola full/partial -> the union's male partner (the husband).
 *  - lobola none/contested -> falls back to the biological father, flagged
 *                 PROVISIONAL (customary allocation unsettled).
 *  - no union recorded -> biological father if known, else unresolved.
 *
 * Remarriage is handled for free: clan is anchored to `bornUnderUnionId`, so a
 * later step-parent union never changes it (ADR-0002, Concept §6).
 */
function pickZuluClanFather(personId: string, graph: GraphStore): LineageParentPick {
  const person = graph.getPerson(personId);
  const unionId = person?.bornUnderUnionId ?? null;
  const union = unionId ? graph.getUnion(unionId) : undefined;

  if (union) {
    if (union.type === "ukungena" && union.onBehalfOfPersonId) {
      return {
        parentId: union.onBehalfOfPersonId,
        provisional: false,
        note: "levirate (ukungena): clan follows the deceased husband's line",
      };
    }
    const husband = unionPartnerOfSex(union, "male", graph);
    if (union.lobolaStatus === "full" || union.lobolaStatus === "partial") {
      return { parentId: husband, provisional: false };
    }
    // none / contested
    const bioFather = biologicalParentOfSex(personId, "male", graph);
    return {
      parentId: bioFather ?? husband ?? null,
      provisional: true,
      note: "lobola not settled; customary clan allocation is provisional",
    };
  }

  const bioFather = biologicalParentOfSex(personId, "male", graph);
  if (bioFather) {
    return {
      parentId: bioFather,
      provisional: false,
      note: "no union recorded; using biological father's line",
    };
  }
  return { parentId: null, provisional: true, note: "lineage father unknown" };
}

export const zuluCulture: CultureConfig = {
  id: "zulu",
  descentDirection: "patrilineal",
  exogamousKinds: ["clan"],
  streams: [{ kind: "clan", pickParent: pickZuluClanFather }],
};
