import type { CultureConfig, GraphStore } from "./types";
import { computeExogamousAffiliations } from "./descentEngine";

export interface ClanPairAdvisory {
  /** True if the two people share a clan/totem the taboo applies to. */
  shareClan: boolean;
  /** The affiliation kinds (and shared value) that matched. */
  sharedKinds: { kind: string; value: string }[];
  /** True if any relevant affiliation is provisional or unresolved. */
  provisional: boolean;
  /** Plain-language, advisory-only message. Never a verdict. */
  message: string;
}

/**
 * Clan-pair advisory (ADR-0003). Reports whether two people share an inherited
 * clan/totem — the shared-clan exogamy test only. It reads COMPUTED DESCENT
 * (via the engine) and nothing about rearing/household/belonging, because the
 * taboo is blood/lineage-based. It is explicitly advisory: it states clan-pair
 * status and cultural context, not a ruling, and implies no legal or genetic
 * certainty. The traced blood-path test is deferred to phase 2 (needs density).
 */
export function clanPairAdvisory(
  personAId: string,
  personBId: string,
  culture: CultureConfig,
  graph: GraphStore,
): ClanPairAdvisory {
  const a = computeExogamousAffiliations(personAId, culture, graph);
  const b = computeExogamousAffiliations(personBId, culture, graph);

  const sharedKinds: { kind: string; value: string }[] = [];
  for (const affA of a) {
    const match = b.find(
      (affB) =>
        affB.kind === affA.kind &&
        affA.value !== null &&
        affA.value === affB.value,
    );
    if (match && affA.value) sharedKinds.push({ kind: affA.kind, value: affA.value });
  }

  const provisional = [...a, ...b].some(
    (aff) => aff.provisional || aff.value === null,
  );
  const shareClan = sharedKinds.length > 0;

  let message: string;
  if (shareClan) {
    const names = sharedKinds.map((s) => s.value).join(", ");
    message =
      `These two share a clan (${names}). In many cultures this means they are ` +
      `regarded as kin and customarily may not marry. This is advisory and ` +
      `cultural context only — not a ruling. Confirm with family elders.`;
  } else {
    message =
      `No shared clan was found between these two on the recorded lineage. ` +
      `This is advisory only and does not confirm the absence of a blood ` +
      `relationship; a traced blood-path check is not yet available.`;
  }
  if (provisional) {
    message +=
      ` Note: at least one person's clan is provisional or unknown (e.g. ` +
      `unsettled bridewealth or an unknown parent), so treat this result with caution.`;
  }

  return { shareClan, sharedKinds, provisional, message };
}
