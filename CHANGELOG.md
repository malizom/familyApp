# Changelog

All notable changes to this project are recorded here.

## [Unreleased]

### Added — 2026-12-23 — Design library initialised
- Concept v1 and Scope Register v1 brought into the repo.
- Design brief, architecture skeleton, draft data model, and key flows.
- ADRs: offline-first (0001), pluggable descent engine (0002), clan-pair advisory marriage check (0003). Stack ADR (0004) proposed, awaiting ratification.
- Implementation backlog seeded from the scope register.

### Changed — 2026-12-23 — ADR-0004 reframed for continental scale
- Added pan-African constraints (multi-jurisdiction residency/privacy, low-end Android, i18n, latency, OTP deliverability).
- Backend-home fork made explicit: Azure SA North (recommended for continental) vs Supabase (fastest MVP). Still Proposed.

### Added — 2026-12-23 — First implementation leg: descent engine
- `packages/descent-engine` — pure TypeScript, backend/framework-independent (ADR-0002, ADR-0003).
- Pluggable per-culture engine with Zulu (patrilineal) config and an Akan (matrilineal + ntoro) config proving pluggability.
- Clan-pair advisory reading computed descent only.
- 12 passing tests covering fostering, remarriage, levirate (ukungena), unknown-parent, no-lobola, and matrilineal cases; `tsc` clean.
- Backend/Azure leg deliberately not built yet (ADR-0004 decision log); all work stays in GitHub.

### Added — 2026-12-23 — Zulu clan/izithakazelo seed library (C2)
- `data/cultures/zulu/clans.json` — 8 seed clans (Zulu, Mthembu, Buthelezi full; Khumalo partial; Ndlovu, Mkhize, Dlamini, Cele praise-names), every line sourced and verbatim, all `seed-unverified`.
- `data/cultures/README.md` — provenance discipline: nothing invented, everything elder-verifiable, sources recorded.

### Decided — 2026-12-23
- Client stack confirmed: **React Native + Expo (TypeScript)** (ADR-0004).

### Added — 2026-12-23 — Epic B: offline tree capture
- `packages/kinship-store` — in-memory kinship graph implementing the engine's `GraphStore` (descent reads straight from it), with mutations, serialisation, and a persistence port; 7 tests.
- `apps/mobile` **Family** tab — add people, link parents, and watch inherited clan compute live up the lineage. Persists on-device via AsyncStorage (JSON snapshot); fully offline.
- `Person.displayName` added to the shared type (engine ignores it; matches data model `display_name`).
- Verified: `tsc` clean, 25 package tests pass, `expo export` bundles (619 modules). SQLite + sync remain the later upgrade.
- **Unions + lobola + levirate capture:** a Unions manager (partners, type marriage/ukungena/cohabitation, lobola status, on-behalf-of for levirate) and a per-person "born under union" selector. Clan recomputes from union rules. 2 store tests prove levirate and remarriage compute correctly through the store (27 tests total).
- **Belonging view + rearing links (B6):** capture carers/guardians (rearing edges) in a person's "Raised by (household)" section, rendered as lived family, with the clan badge visibly unchanged — the concept's "carry one clan, live inside another" made concrete.
- **Reunion bulk-capture (B5):** a quick-add flow — type-a-name-hit-return rapid entry plus paste-a-list — for seeding many people fast at a gathering, with a running "added this session" tally.
- **Unknown-parent placeholder (B4):** add an unknown father/mother as a first-class resolvable stub (clan goes unresolved/provisional), shown distinctly in the list, with a resolve flow that names the stub and lets the clan flow down to descendants. 2 store tests.
- **House (izindlu) + confirmation state (B3/B2):** House entity in the store with a Houses manager in the Unions screen (create a house, tag a union to it; shown in the union label). Edges now carry `confirmation_state` (defaults `user_confirmed`; `elder_confirmed` dormant for phase 2). 2 store tests (31 total).
- **POPIA consent (Epic F / F1):** per-person, per-purpose consent (tree inclusion / discovery) with granted/declined/not-asked, captured in person detail; a living/deceased flag (consent applies to living data subjects only); a family-screen summary of who still needs discovery consent; and `livingWithoutConsent()` — the gate discovery will honour. `Person.deceased` added to the shared type. 3 store tests (34 total).
- **Diaspora map (Epic D / D1):** capture places per person (label/country/current) and a **Map** tab grouping family by country and place (dependency-free). `Person.places` + `store.addPlace()` added; 1 store test (35 total). Interactive pin-map lives in the web preview; native maps deferred.
- **Local match engine + merge (Epic E foundation):** `@familyapp/match-engine` ranks likely-duplicate people (name + clan + place + sex) as hypotheses — never auto-applied; `store.mergePersons()` reassigns edges/unions/consents/places onto the kept record; a **Matches** surface in the app reviews and merges duplicates (e.g. after reunion quick-add). 6 match tests + 2 merge tests (43 total). Cross-tree online discovery still awaits the backend.
- **Unknown-parent resolution (Epic E):** `resolvePlaceholder()` ranks real people who could be an unknown-parent stub — by co-parenting via a union, co-parenting a sibling, a matching known clan, or a shared place (sex/cycle-safe). Surfaced in the placeholder's resolve screen with a "This is them" action that merges. 4 resolve tests (47 total).

### Added — 2026-12-23 — Mobile app (offline preview slice)
- Monorepo via npm workspaces (`packages/*`, `apps/*`).
- `packages/clan-library` — typed loader + view-models over the seed data (6 tests).
- `apps/mobile` — Expo SDK 58 app: **Salutations** screen (reads the seed library) and **Clan check** screen (clan-pair advisory via the engine). Offline, no backend.
- Verified: `tsc` clean, 18 package tests pass, and `expo export` bundles (609 modules). On-device visual QA still needs a simulator run.
