# @familyapp/descent-engine

The conceptual heart of familyApp as pure, dependency-free TypeScript: it computes a person's **inherited clan/lineage** and runs the **clan-pair advisory**. Backend- and framework-independent by design — the same code runs on-device (offline) and server-side (ADR-0004).

Implements **ADR-0002** (pluggable per-culture descent engine) and **ADR-0003** (clan-pair advisory).

## Why this exists first

It needs no backend, no UI framework, and no cloud infra — so it can be built and proven while those decisions wait. And it encodes the project's core bet (Concept §4–§6): **descent is computed, never a free field**, and **belonging ≠ descent**.

## Core ideas in code

- `computeAffiliations(personId, culture, graph)` → the person's lineage streams (a *set*, so Akan `abusua` + `ntoro` coexist). Each result carries `value`, `source` (`asserted` / `derived` / `unresolved`), and a `provisional` flag.
- Descent is derived by walking **lineage** parents chosen per culture, modulated by the governing **union**'s `lobolaStatus` and `ukungena` (levirate). **Rearing/household edges are never read** for descent.
- `clanPairAdvisory(aId, bId, culture, graph)` → shared-clan (exogamy) check, reading computed descent only. Advisory, never a verdict; the traced blood-path test is deferred to phase 2.

## Cultures

- `zuluCulture` — patrilineal; ships with the MVP.
- `akanCulture` — matrilineal `abusua` + patrilineal `ntoro`; included to **prove** the engine is pluggable (not shipped in the Zulu MVP).

Adding a culture = a new `CultureConfig` (descent direction, streams, exogamous kinds). The engine does not change.

## What the tests prove

| Case | Expectation |
|---|---|
| Fostering | child keeps the lineage clan; the rearing uncle's clan is ignored |
| Remarriage | clan is immutable; half-siblings in one home carry different clans |
| Levirate (ukungena) | clan follows the deceased husband, not the biological genitor |
| Unknown parent | resolves to a provisional, unresolved clan — never crashes |
| No lobola | inherits but flags the clan provisional |
| Akan | matrilineal `abusua` + patrilineal `ntoro` resolved together |
| Advisory | shared clan flagged; same household but different clans ≠ kin; shared `ntoro` does not trigger the taboo |

## Develop

```bash
npm install
npm test        # vitest
npm run typecheck
```

> This is domain logic only. It defines a `GraphStore` interface it reads from; the real store (local SQLite / Postgres) is wired later per ADR-0004. `InMemoryGraph` is the reference implementation used by the tests.
