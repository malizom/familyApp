import type { Person, ParentChildEdge, Union } from "@familyapp/descent-engine";

/**
 * A proposed match between two people. Never auto-applied — surfaced for a
 * human to confirm or dismiss (the concept's propose-then-confirm model).
 */
export interface DuplicateHypothesis {
  kind: "duplicate";
  aId: string;
  bId: string;
  score: number; // 0..1, higher = more likely the same person
  reasons: string[];
}

export interface MatchOptions {
  /** Resolve a person's inherited clan (usually via the descent engine + store). */
  clanOf?: (personId: string) => string | null;
  /** Minimum score to surface a hypothesis. Default 0.5. */
  threshold?: number;
}

function norm(s?: string): string {
  return (s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(s?: string): string[] {
  return norm(s).split(" ").filter((t) => t.length >= 3);
}

function sharedPlace(a: Person, b: Person): string | null {
  const pa = a.places ?? [];
  const pb = b.places ?? [];
  for (const x of pa) for (const y of pb) {
    if (norm(x.label) && norm(x.label) === norm(y.label)) return x.label;
  }
  for (const x of pa) for (const y of pb) {
    if (x.country && y.country && norm(x.country) === norm(y.country)) return x.country;
  }
  return null;
}

/**
 * Rank likely-duplicate people within a set. Conservative: a known sex
 * mismatch or a known *different* clan disqualifies a pair outright (they
 * cannot be the same person), and unrelated names are skipped. Everything
 * that survives is a hypothesis, not a decision.
 */
export function findDuplicates(people: Person[], opts: MatchOptions = {}): DuplicateHypothesis[] {
  const threshold = opts.threshold ?? 0.5;
  const clanOf = opts.clanOf;
  const candidates = people.filter((p) => !p.isPlaceholder && norm(p.displayName));
  const out: DuplicateHypothesis[] = [];

  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const a = candidates[i];
      const b = candidates[j];

      // Disqualifiers — these make "same person" impossible.
      if (a.sex !== "unknown" && b.sex !== "unknown" && a.sex !== b.sex) continue;
      const clanA = clanOf?.(a.id) ?? null;
      const clanB = clanOf?.(b.id) ?? null;
      if (clanA && clanB && clanA !== clanB) continue;

      const reasons: string[] = [];
      let score = 0;

      const na = norm(a.displayName);
      const nb = norm(b.displayName);
      if (na === nb) {
        score += 0.55;
        reasons.push(`same name "${(a.displayName ?? "").trim()}"`);
      } else {
        const ta = new Set(tokens(a.displayName));
        const shared = tokens(b.displayName).filter((t) => ta.has(t));
        if (shared.length) {
          score += 0.3 + Math.min(0.15, 0.08 * shared.length);
          reasons.push(`shared name part "${shared.join(", ")}"`);
        }
      }
      if (score === 0) continue; // names unrelated

      if (clanA && clanB && clanA === clanB) {
        score += 0.25;
        reasons.push(`same clan ${clanA}`);
      }
      const place = sharedPlace(a, b);
      if (place) {
        score += 0.15;
        reasons.push(`both linked to ${place}`);
      }

      if (score >= threshold) {
        out.push({
          kind: "duplicate",
          aId: a.id,
          bId: b.id,
          score: Math.min(1, +score.toFixed(2)),
          reasons,
        });
      }
    }
  }

  return out.sort(
    (x, y) => y.score - x.score || (x.aId + x.bId).localeCompare(y.aId + y.bId),
  );
}

// ---------------------------------------------------------------------------
// Unknown-parent resolution
// ---------------------------------------------------------------------------

/** The read surface resolvePlaceholder needs (KinshipStore satisfies it). */
export interface ResolveGraph {
  getPerson(id: string): Person | undefined;
  listPeople(): Person[];
  listUnions(): Union[];
  getParentEdges(childId: string): ParentChildEdge[];
  getChildEdges(parentId: string): ParentChildEdge[];
}

/** A proposed identity for an unknown-parent placeholder — surfaced, never auto-applied. */
export interface ResolutionHypothesis {
  kind: "placeholder_resolution";
  placeholderId: string;
  candidateId: string;
  score: number;
  reasons: string[];
}

export interface ResolveOptions {
  clanOf?: (personId: string) => string | null;
  threshold?: number; // default 0.3
}

const label = (p?: Person) => (p?.displayName?.trim() || "someone");

/**
 * Rank real people who could be a given unknown-parent placeholder, by kin
 * inference: being in a union with the child's known other parent, already
 * co-parenting a sibling of the child, a matching clan when the child's clan
 * is known, and a shared place. A known sex mismatch disqualifies a candidate,
 * as does anyone who is the child (or a descendant) — no cycles. Hypotheses
 * only; resolving one is a human decision (then a merge).
 */
export function resolvePlaceholder(
  placeholderId: string,
  graph: ResolveGraph,
  opts: ResolveOptions = {},
): ResolutionHypothesis[] {
  const threshold = opts.threshold ?? 0.3;
  const placeholder = graph.getPerson(placeholderId);
  if (!placeholder || !placeholder.isPlaceholder) return [];

  // The children whose unknown parent this placeholder is.
  const kids = graph
    .listPeople()
    .filter((c) => graph.getParentEdges(c.id).some((e) => e.parentId === placeholderId));
  if (kids.length === 0) return [];

  // The children's known (real) other parents.
  const otherParents = new Set<string>();
  for (const kid of kids) {
    for (const e of graph.getParentEdges(kid.id)) {
      if (e.parentId === placeholderId) continue;
      const par = graph.getPerson(e.parentId);
      if (par && !par.isPlaceholder) otherParents.add(par.id);
    }
  }

  // Forbid the children and their descendants (no cycles).
  const forbidden = new Set<string>([placeholderId]);
  const stack = kids.map((k) => k.id);
  while (stack.length) {
    const id = stack.pop()!;
    if (forbidden.has(id)) continue;
    forbidden.add(id);
    for (const ce of graph.getChildEdges(id)) stack.push(ce.childId);
  }

  const inUnion = (x: string, y: string) =>
    graph.listUnions().some(
      (u) =>
        (u.partnerAId === x && u.partnerBId === y) ||
        (u.partnerBId === x && u.partnerAId === y),
    );

  const out: ResolutionHypothesis[] = [];
  for (const x of graph.listPeople()) {
    if (x.isPlaceholder || forbidden.has(x.id)) continue;
    if (placeholder.sex !== "unknown" && x.sex !== "unknown" && x.sex !== placeholder.sex) continue;

    let score = 0;
    const reasons: string[] = [];

    for (const op of otherParents) {
      if (inUnion(x.id, op)) {
        score += 0.45;
        reasons.push(`in a union with ${label(graph.getPerson(op))}`);
        break;
      }
    }
    // Already co-parents a sibling of the child with the same other parent.
    for (const op of otherParents) {
      const coParentsSibling = graph
        .getChildEdges(op)
        .some((e) => graph.getParentEdges(e.childId).some((pe) => pe.parentId === x.id));
      if (coParentsSibling) {
        score += 0.4;
        reasons.push(`already a parent with ${label(graph.getPerson(op))} of another child`);
        break;
      }
    }
    // Clan match when the child's clan is directly known but the father isn't.
    if (opts.clanOf) {
      const kidClan = kids
        .flatMap((k) => k.assertedAffiliations ?? [])
        .find((a) => a.kind === "clan")?.value;
      if (kidClan && opts.clanOf(x.id) === kidClan) {
        score += 0.25;
        reasons.push(`clan ${kidClan} matches`);
      }
    }
    // Shared place with a child or the known other parent.
    const places = [...kids, ...[...otherParents].map((id) => graph.getPerson(id))].filter(
      Boolean,
    ) as Person[];
    if (places.some((p) => sharedPlace(p, x))) {
      score += 0.15;
      reasons.push("shares a place");
    }

    if (score >= threshold) {
      out.push({
        kind: "placeholder_resolution",
        placeholderId,
        candidateId: x.id,
        score: Math.min(1, +score.toFixed(2)),
        reasons,
      });
    }
  }

  return out.sort(
    (a, b) => b.score - a.score || a.candidateId.localeCompare(b.candidateId),
  );
}
