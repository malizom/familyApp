import {
  InMemoryGraph,
  clanPairAdvisory,
  zuluCulture,
  type ClanPairAdvisory,
  type CultureConfig,
} from "@familyapp/descent-engine";
import zuluData from "../../../data/cultures/zulu/clans.json";

export type Completeness = "full" | "praise-names" | "partial";

export interface ClanEntry {
  clanName: string;
  aliases: string[];
  izithakazelo: string[];
  meanings?: Record<string, string>;
  completeness: Completeness;
  verificationStatus: string;
  audioAssetId: string | null;
  notes?: string;
  sources: string[];
}

export interface CultureLibrary {
  cultureId: string;
  culture: CultureConfig;
  caveat: string;
  entries: ClanEntry[];
}

/** The Zulu seed library, wired to the Zulu descent config. */
export const zuluLibrary: CultureLibrary = {
  cultureId: zuluData.meta.culture,
  culture: zuluCulture,
  caveat: zuluData.meta.caveat,
  entries: zuluData.entries as ClanEntry[],
};

/** All clans in a library, sorted by name. */
export function listClans(lib: CultureLibrary = zuluLibrary): ClanEntry[] {
  return [...lib.entries].sort((a, b) => a.clanName.localeCompare(b.clanName));
}

/** Look up a clan by its name or any alias (case-insensitive). */
export function getClan(
  name: string,
  lib: CultureLibrary = zuluLibrary,
): ClanEntry | undefined {
  const n = name.trim().toLowerCase();
  return lib.entries.find(
    (e) =>
      e.clanName.toLowerCase() === n ||
      e.aliases.some((a) => a.toLowerCase() === n),
  );
}

/** The praise lines (izithakazelo) for a clan, empty if unknown. */
export function salutationLines(
  clanName: string,
  lib: CultureLibrary = zuluLibrary,
): string[] {
  return getClan(clanName, lib)?.izithakazelo ?? [];
}

/**
 * Clan-pair advisory between two clans directly (the screen's entry point):
 * builds a minimal two-person graph with each person's clan asserted and runs
 * the engine's advisory. Keeps all taboo logic in the engine (ADR-0003).
 */
export function advisoryBetweenClans(
  clanA: string,
  clanB: string,
  lib: CultureLibrary = zuluLibrary,
): ClanPairAdvisory {
  const graph = new InMemoryGraph()
    .addPerson({ id: "A", sex: "unknown", assertedAffiliations: [{ kind: "clan", value: clanA }] })
    .addPerson({ id: "B", sex: "unknown", assertedAffiliations: [{ kind: "clan", value: clanB }] });
  return clanPairAdvisory("A", "B", lib.culture, graph);
}
