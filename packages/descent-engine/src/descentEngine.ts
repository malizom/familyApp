import type {
  Affiliation,
  AffiliationKind,
  CultureConfig,
  GraphStore,
  Stream,
} from "./types";

/**
 * Compute a person's inherited lineage affiliations.
 *
 * For each stream the culture declares, the value is resolved by:
 *  1. an asserted affiliation on the person (a directly-known clan), else
 *  2. walking to the stream's lineage parent and inheriting theirs.
 *
 * Descent is COMPUTED, never read from a free "clan" field (ADR-0002), so it
 * stays correct as parentage/union facts change. The result is a set, so
 * multi-stream cultures (e.g. Akan abusua + ntoro) are represented naturally.
 */
export function computeAffiliations(
  personId: string,
  culture: CultureConfig,
  graph: GraphStore,
): Affiliation[] {
  return culture.streams.map((stream) =>
    resolveStream(personId, stream, graph, [personId]),
  );
}

/** Convenience: the affiliations the exogamy taboo applies to. */
export function computeExogamousAffiliations(
  personId: string,
  culture: CultureConfig,
  graph: GraphStore,
): Affiliation[] {
  return computeAffiliations(personId, culture, graph).filter((a) =>
    culture.exogamousKinds.includes(a.kind),
  );
}

function resolveStream(
  personId: string,
  stream: Stream,
  graph: GraphStore,
  path: string[],
): Affiliation {
  const person = graph.getPerson(personId);

  // 1. Directly-known fact on this person.
  const asserted = person?.assertedAffiliations?.find((a) => a.kind === stream.kind);
  if (asserted) {
    return {
      kind: stream.kind,
      value: asserted.value,
      source: "asserted",
      provisional: false,
      via: path,
    };
  }

  // 2. Walk to the lineage parent for this stream.
  const pick = stream.pickParent(personId, graph);
  if (!pick.parentId) {
    return unresolved(stream.kind, path, pick.note ?? "lineage parent unknown");
  }

  // Cycle guard (malformed data must not loop forever).
  if (path.includes(pick.parentId)) {
    return unresolved(stream.kind, [...path, pick.parentId], "lineage cycle detected");
  }

  const parentAffiliation = resolveStream(pick.parentId, stream, graph, [
    ...path,
    pick.parentId,
  ]);

  return {
    kind: stream.kind,
    value: parentAffiliation.value,
    source: parentAffiliation.value === null ? "unresolved" : "derived",
    provisional: pick.provisional || parentAffiliation.provisional,
    via: parentAffiliation.via,
    note: pick.note ?? parentAffiliation.note,
  };
}

function unresolved(
  kind: AffiliationKind,
  path: string[],
  note: string,
): Affiliation {
  return { kind, value: null, source: "unresolved", provisional: true, via: path, note };
}
