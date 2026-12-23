# ADR-0003: Marriage check ships as a clan-pair advisory

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** Malizo

## Context

Most anchored cultures forbid marriage within one's own clan/totem; clan-mates are considered kin regardless of distance. "Can we marry?" is therefore a real, high-intent question and the strongest youth-adoption hook. Crucially it is **density-independent** — it works with a network of two — whereas discovery/matching is worthless until the graph is dense. The scope register originally left the full marriage engine out of v1; this ADR records the middle path chosen instead.

## Decision

v1 ships a **clan-pair advisory**: given two people, it reports whether they share an inherited clan/totem (the shared-clan taboo test), reading only the **descent** value from the engine (ADR-0002), never household/belonging. The full **traced blood-path test** (shared ancestor within N generations) is **deferred** — it needs graph depth the MVP won't have.

The advisory is explicitly advisory: it states clan-pair status and cultural context, not a verdict, and never implies legal or genetic certainty.

## Consequences

- Delivers most of the adoption value immediately at low cost and de-risks the cold start, without waiting for density.
- Must read descent only; household proximity and belonging edges are irrelevant to the taboo and must not leak into the result.
- When graph density and the blood-path test arrive (phase 2), the advisory upgrades to the two-test engine described in concept §9 without changing its surface.
- UI/copy must avoid presenting the advisory as a blood/genetic ruling or as permission.

## Alternatives considered

- **Full two-test engine in v1** (blood-path + shared-clan). Deferred: blood-path needs density the MVP lacks.
- **No marriage check in v1** (original scope pick). Rejected: drops the one density-independent adoption hook while keeping density-dependent discovery.
