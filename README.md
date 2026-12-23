# familyApp

An **African-first family-lineage and kin-discovery platform**. Family members co-build a shared lineage graph, confirm relationships, hear clan salutations, see family on a global map, and — as the network grows — find relatives they didn't know they had.

Differentiator: African kinship is the **primary data model**, not a bolt-on — clan names and totems as first-class identity, salutations built in, and a schema designed for kinship fostering, blended families, multi-house (izindlu) families, matrilineal descent, bridewealth, and oral lineage.

> **MVP anchor:** Zulu (izithakazelo) · **Platform:** mobile-first, web to follow · **Status:** design-library phase (pre-implementation).

---

## How this project is run

Development follows a fixed method — **nothing gets built before scope is locked**:

```
concept  →  scope register (feature decisions)  →  design library (brief, architecture, data model, ADRs, flows, tickets)  →  implementation
   ✅                    ✅                                        ◀ we are here                                              (not started)
```

This repository **is** the design library. Code is added only after the stack ADR (`docs/adr/0004`) is ratified.

## Repository map

| Path | What's there |
|---|---|
| `docs/concept/` | Concept v1 — the thinking, the descent/belonging model, cultural research |
| `docs/scope/` | Scope register v1 — every feature's IN/OUT/FLAG status for the MVP |
| `docs/design-library/` | Brief, architecture, data model, flows |
| `docs/adr/` | Architecture Decision Records — one file per locked decision |
| `docs/tickets/` | Implementation backlog (seeded from the scope register) |
| `packages/descent-engine/` | Pure TS: pluggable descent engine + clan-pair advisory (tested) |
| `packages/clan-library/` | Typed loader + view-models over the culture seed data (tested) |
| `packages/kinship-store/` | Offline kinship graph (implements the engine's GraphStore) + persistence port (tested) |
| `packages/match-engine/` | Ranks likely-duplicate people as hypotheses for confirmation (tested) |
| `apps/mobile/` | Expo (React Native) client — offline tree capture + salutations + clan check |
| `data/cultures/` | Clan / izithakazelo seed data (sourced, seed-unverified) |

## Monorepo

npm workspaces (`packages/*`, `apps/*`). From the root: `npm install`, then `npm test` (all packages) or `cd apps/mobile && npm run android`. The backend/Azure leg is not built yet — everything here runs with no backend.

## The core idea in one table

Every African kinship system we examined keeps two facts separate; so does this platform:

| | **Descent** | **Belonging** |
|---|---|---|
| Basis | blood / lineage law | social / ritual |
| Mutable? | no — *computed* by rule | yes — *conferred* by a family |
| Plural? | one | can be several |
| Read by | the marriage/compatibility check | the everyday family view (UI) |

A person can **carry** one clan (descent) and **live inside** another (belonging). Both are true. See `docs/concept/concept-v1.md` §4.

## Current open decisions

Tracked in `docs/adr/0004` and the scope register:
1. **Mobile + backend stack** — proposed, awaiting ratification (the next gate).
2. Multi-house (izindlu) UI depth for v1.
3. Licensing.

## Status of locked decisions

See `docs/scope/scope-register-v1.md` §1 and the ADRs. In short: Zulu-anchored, mobile-first, offline-first, pluggable descent engine, marriage check shipped as a thin "clan-pair advisory", elder verification deferred to phase 2.
