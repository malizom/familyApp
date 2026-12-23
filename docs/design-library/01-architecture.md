# Architecture (v1)

Status: **skeleton** — fills out once ADR-0004 (stack) is accepted. Decisions here are governed by the ADRs; this document is the narrative that ties them together.

## Shape

```
┌─────────────────────────────┐        sync         ┌──────────────────────────┐
│  Mobile client (offline-1st)│  ◀───────────────▶  │  Backend (managed)        │
│                             │   field-level merge  │                          │
│  • UI (belonging view)      │                      │  • Postgres (people,     │
│  • Local store (SQLite)     │                      │    edges, unions, houses)│
│  • Descent engine (shared TS)                      │  • Auth (phone OTP)      │
│  • Clan-pair advisory       │                      │  • Storage (salutation   │
│  • Map                      │                      │    audio, media)         │
└─────────────────────────────┘                      │  • Descent engine (same  │
                                                      │    shared TS package)    │
            online-only features ───────────────────▶│  • AI link-hypothesis    │
            (discovery, matching)                     │  • Consent / POPIA       │
                                                      └──────────────────────────┘
```

## Key architectural commitments

1. **Offline-first** (ADR-0001): capture and local view never require the network; discovery/matching are online-only.
2. **Shared domain logic**: the descent engine and clan-pair advisory are one TypeScript package used identically on device and server (ADR-0002, ADR-0003).
3. **Relational graph** (ADR-0004): Postgres with recursive CTEs for ancestor traversal; no separate graph DB in v1.
4. **Belonging/descent split** enforced at the boundary: UI reads belonging edges; the marriage/ancestral features read computed descent only.
5. **POPIA by design**: consent records are first-class; row-level security maps to per-subject access.

## To be specified (follow-up, after ADR-0004)

- Sync engine selection and conflict-resolution rules (field-level merge policy).
- Auth flow (phone OTP) and session model.
- Media handling (audio salutation capture, storage, economical download).
- AI link-hypothesis service boundary (proposes ranked candidates; never auto-commits).
- Environments, CI, release process.
