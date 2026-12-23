# ADR-0004: Mobile and backend stack

- **Status:** Proposed (awaiting ratification — this is the current gate)
- **Date:** 2026-12-23
- **Deciders:** Malizo

## Context

v1 is mobile-first (web follows), offline-first (ADR-0001), and models a **graph** of people with typed edges and union objects. Constraints that drive the choice:

1. **Offline-first with sync** is mandatory — rules out thin API-only clients.
2. **Mobile-first, one shared core, web later** — favours a cross-platform client over separate native codebases.
3. **South African context** — data-light, cost-sensitive, small initial team; favours managed services over self-hosted ops.
4. **Graph-shaped data** — people + typed edges (genetic / lineage / rearing / legal) + union objects + ancestor traversal for the descent engine and the (later) blood-path test.
5. **POPIA** — data residency and consent records matter; the backend must make per-subject consent and deletion tractable.

## Decision (proposed)

| Layer | Proposed choice | Why |
|---|---|---|
| **Client** | **React Native + Expo (TypeScript)** | One codebase for iOS/Android now, React web later via the same component model and shared TS domain logic (incl. the descent engine). Largest talent pool in SA. |
| **Local store + sync** | **SQLite on-device + a sync engine (e.g. PowerSync or ElectricSQL)** | Satisfies ADR-0001 natively; field-level sync handles the offline-edit-merge concern. |
| **Backend data** | **PostgreSQL** (managed — Supabase or Neon) | Relational model holds people + typed edges cleanly; recursive CTEs do ancestor traversal without a separate graph DB. Mature, cheap, POPIA-friendly (region selectable). |
| **Backend services** | **Supabase** (Postgres + auth + storage + row-level security) *or* a thin **NestJS** API if we outgrow it | Fastest path for a small team; RLS maps well to POPIA per-subject access; storage for audio salutations. |
| **Descent engine** | **Shared TypeScript package** | Runs the same on device (offline) and server; per-culture configs (ADR-0002) as data. |

## Why Postgres over a graph database (Neo4j)

The graph is shallow and traversals are bounded (ancestors within N generations). Postgres recursive CTEs cover this at a fraction of the operational cost and with far better managed-hosting and offline-sync options. Revisit only if traversal depth/complexity outgrows SQL.

## Consequences

- Shared TS domain logic (descent engine, clan-pair advisory) is written once, used on device and server.
- Sync-engine choice (PowerSync vs ElectricSQL vs custom) becomes its own follow-up ADR once this is accepted.
- Expo managed workflow may need a dev build for some native modules (SQLite/sync); acceptable.

## Alternatives considered

- **Flutter + Dart.** Strong offline story, but splits domain logic from a future React web client and the TS ecosystem; smaller local hiring pool.
- **Native iOS/Android.** Rejected for v1: two codebases, slowest path, no web reuse.
- **Firebase/Firestore.** Good offline sync, but weaker relational/graph querying for descent traversal and less POPIA region control than managed Postgres.
- **Neo4j graph DB.** Rejected for v1: operational overhead and weak offline-sync fit outweigh the benefit for shallow, bounded traversals.

## Open sub-decisions (after this ADR is accepted)

1. Sync engine: PowerSync vs ElectricSQL vs custom.
2. Supabase-managed vs self-managed Postgres (POPIA residency — SA/EU region).
3. Auth method (phone-number OTP is the natural fit for the SA mobile-first audience).
