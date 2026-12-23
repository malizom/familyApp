# ADR-0004: Mobile and backend stack

- **Status:** Accepted in part — client & shared-engine direction accepted; **backend home = Azure (intended) but deferred**, not provisioned yet. All development stays in the GitHub repo for now.
- **Date:** 2026-12-23
- **Deciders:** Malizo

> **Decision log (2026-12-23):** Backend will likely be Azure (SA North), but that leg is **not** built yet — no cloud infra is provisioned. Work proceeds in GitHub on the backend-independent legs: the shared TypeScript descent engine and the mobile client (**React Native + Expo, confirmed 2026-12-23**). The backend-home fork below is therefore parked, not closed, with Azure as the standing intent.

## Context

v1 is mobile-first (web follows), offline-first (ADR-0001), and models a **graph** of people with typed edges and union objects. The product is intended to scale **pan-African**, not South-African-only — this is a primary design force, not a later concern. Constraints that drive the choice:

1. **Offline-first with sync** is mandatory — rules out thin API-only clients.
2. **Mobile-first, one shared core, web later** — favours a cross-platform client over separate native codebases.
3. **Continental device reality** — low-end Android dominates; 2G/3G common; data costly; app-store access and update latency vary by market.
4. **Graph-shaped data** — people + typed edges (genetic / lineage / rearing / legal) + union objects + ancestor traversal for the descent engine and the (later) blood-path test.
5. **Multi-jurisdiction privacy & data residency** — not just POPIA (ZA) but NDPA (Nigeria), DPA 2019 (Kenya), DPA (Ghana) and others; several regimes have data-localisation expectations. Consent, residency and deletion must be jurisdiction-aware.
6. **Many languages and cultures** — dozens of clan/descent systems and UI languages; the culture library is the primary scaling axis (ADR-0002).

## Continental scale — what changes (and what doesn't)

**Doesn't change** (the continental case *reinforces* these):
- **React Native + Expo** — one codebase across fragmented Android/iOS markets, strong low-end-Android reach, and **OTA updates (EAS Update)** to push fixes across many countries without per-market app-store round-trips.
- **Offline-first** — even more essential across intermittent/expensive connectivity.
- **Shared TypeScript descent engine** — the pluggable per-culture config (ADR-0002) *is* the continental scaling mechanism.

**Becomes a pillar** at continental scale:
- **Data residency + multi-regime privacy.** Primary data should sit in an **in-continent region**, and the consent model must carry the subject's **country/jurisdiction** so processing and deletion obey the right regime. This is the single biggest change the continental lens forces.
- **i18n/l10n from day one** — UI localisation + culture libraries as content, not code.
- **Latency/geography** — a single far region serves West/East/North Africa poorly; media (salutation audio, map tiles) via CDN, and regional read replicas as the graph grows.
- **OTP deliverability** — SMS cost/reliability varies by country; use a pan-African-capable provider (e.g. Africa's Talking) with fallbacks, and consider **WhatsApp OTP** given WhatsApp's continental ubiquity.

## Decision (proposed)

| Layer | Proposed choice | Why |
|---|---|---|
| **Client** | **React Native + Expo (TypeScript)**, low-end-Android-first, EAS OTA | One codebase now, web later; OTA across markets; small/data-light bundle |
| **Local store + sync** | **SQLite on-device + sync engine** (PowerSync / ElectricSQL) | Satisfies ADR-0001; field-level merge for offline edits |
| **Backend data** | **PostgreSQL in an in-continent region**, residency-aware | Relational model holds people + typed edges; recursive CTEs do ancestor traversal; region-selectable for residency |
| **Backend home** | **Azure (South Africa North, Johannesburg)** — *recommended for continental* — aligned to your existing Azure estate, conventions and reuse-first standard; **vs Supabase** for fastest MVP | See fork below |
| **Descent engine** | **Shared TypeScript package** | Same logic on device (offline) and server; per-culture configs as data |
| **Auth** | **Phone-number OTP**, pan-African SMS provider + WhatsApp OTP option | Fits the mobile-first continental audience |
| **Discovery/matching** | Online-only; add a search/match index (OpenSearch or a graph projection) **in phase 2** if traversal/scale outgrows SQL | Keep v1 simple; scale the matcher when density demands |

## The one open fork: backend home

- **Azure, SA North (recommended for continental).** In-continent residency (Johannesburg), aligns with your existing Azure estate, Terraform/conventions and reuse-first standard, and Azure Postgres Flexible Server + read replicas give a clean multi-region path. Trade-off: more initial setup than a BaaS.
- **Supabase (fastest MVP).** Postgres + auth + storage + RLS out of the box, quickest to first build. Trade-off: in-continent residency is constrained by Supabase's region list (likely EU, not af-south), which cuts against the residency pillar — so it suits a speed-first pilot more than a continental production base.

**Recommendation:** Azure SA North for a continental, compliance-weighted product; Supabase only if the priority is a throwaway-fast pilot we expect to re-platform.

## Why Postgres over a graph database (Neo4j)

Traversals are shallow and bounded (ancestors within N generations); Postgres recursive CTEs cover this at far lower operational cost, with better managed-hosting, residency and offline-sync options. At continental scale, add a dedicated **search/match index** for discovery rather than switching the system of record to a graph DB.

## Consequences

- Shared TS domain logic (descent engine, clan-pair advisory) written once, used on device and server.
- Follow-up ADRs once this is accepted: sync-engine choice; region/residency topology and jurisdiction-aware consent; auth/OTP provider; media/CDN.
- Choosing Azure now avoids a later re-platform for residency; choosing Supabase trades that for speed.

## Alternatives considered

- **Flutter + Dart.** Strong offline story, but splits domain logic from a future React web client and the TS ecosystem; smaller local hiring pool.
- **Native iOS/Android.** Rejected for v1: two codebases, slowest, no web reuse.
- **Firebase/Firestore.** Good offline sync, weaker relational/graph querying and less residency control than managed Postgres.
- **Neo4j as system of record.** Rejected for v1: operational overhead and weak offline-sync/residency fit for shallow, bounded traversals.
