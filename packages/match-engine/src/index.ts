import type { Person } from "@familyapp/descent-engine";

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
