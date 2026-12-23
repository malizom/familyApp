# Implementation Backlog (seeded from Scope Register v1)

Status: **seeded, not estimated.** Tickets are written once ADR-0004 (stack) is accepted; order reflects dependency, not sprint planning. `[blocked]` = waiting on the stack decision.

## Epic A — Foundations
- A1. Repo tooling: client app skeleton, shared TS domain package, CI. ✅ monorepo (npm workspaces) + Expo app + three shared packages (descent-engine, clan-library, kinship-store); `expo export` bundles.
- A2. Postgres schema from `docs/design-library/02-data-model.md` (Person, ParentChildEdge, Union, House, Culture, ClanLibraryEntry, Consent). `[deferred with backend]`
- A3. Local store + sync engine spike. ◗ local store done (`@familyapp/kinship-store`, in-memory + AsyncStorage snapshot); sync engine `[deferred with backend]`.
- A4. Auth: phone-number OTP. `[deferred with backend]`

## Epic B — Core graph & capture
- B1. Person node CRUD (offline-first). ✅ `@familyapp/kinship-store` + Family screen (add/update, persisted via AsyncStorage).
- B2. Typed edges (genetic / lineage / rearing / legal) with `confirmation_state`. ◗ genetic + rearing linking in UI; lineage/legal in model + store, UI pending. `confirmation_state` now on edges (defaults `user_confirmed`; `elder_confirmed` dormant for phase 2).
- B3. Union objects (type, lobola_status, start/end/end_reason) + House (izindlu). ✅ unions captured (type, lobola, levirate on-behalf-of) + born-under assignment + House (izindlu) capture and union tagging. start/end-date UI pending.
- B4. Unknown-parent placeholder as first-class resolvable node. ✅ add unknown father/mother, shown distinctly; resolve flow fills the stub and the clan flows down; **suggestions** (`resolvePlaceholder`) propose who the stub is and "This is them" merges. 2 store + 4 resolve tests.
- B5. **Reunion bulk-capture** flow (priority capture path). ✅ quick-add (type + return) and paste-a-list, with a session tally.
- B6. Belonging-view rendering (siblings as siblings; foster/step parent as "father"). ✅ "Raised by (household)" capture + belonging/descent split shown in person detail.

## Epic C — Cultural layer (Zulu)
- C1. DescentEngine interface + **Zulu patrilineal config** (ADR-0002). ✅ done — `packages/descent-engine`.
- C2. Clan library (isibongo + izithakazelo) data + seed content. ✅ seeded — `data/cultures/zulu/clans.json` (8 clans, sourced, seed-unverified). Expand/verify ongoing.
- C3. **Salutation card** with audio. ✅ card done (offline, reads seed library); audio playback pending.
- C4. **Clan-pair advisory** (ADR-0003) — reads computed descent only. ✅ done (engine + advisory screen).

## Epic D — Map
- D1. Global family map; person locations. ◗ place capture per person + a Map tab grouping family by country/place (dependency-free); interactive pin-map lives in the web preview; native pin-map (react-native-maps) deferred.
- D2. Bridge-node linking across clusters. ◗ surfaced in copy; visual bridge-linking pending.

## Epic E — Discovery (online)
- E1. AI link-hypothesis service (ranked candidates; never auto-commit). ◗ **local** match engine shipped (`@familyapp/match-engine`): ranks likely-duplicate people (name + clan + place + sex) **and** resolves unknown-parent placeholders (co-parent via union / sibling, clan, place) as hypotheses, never auto-applied. Cross-tree/online hypotheses still need the backend.
- E2. Discovery confirm flow → `user_confirmed`. ◗ local confirm = merge: a Matches surface reviews duplicates; confirming runs `store.mergePersons()` (keeps the richer record, moves all links). Online confirm flow pending backend.

## Epic F — Privacy / POPIA (cross-cutting, not last)
- F1. Consent records for living subjects; capture before discovery processing. ✅ per-person, per-purpose (tree inclusion / discovery) consent in the store + person detail; living/deceased flag; family-screen summary; `livingWithoutConsent()` is the gate discovery will use. 3 store tests.
- F2. Privacy-gating of reason-for-arrangement.
- F3. Data-subject rights (access/deletion) scaffolding.

## Deferred to phase 2 (tracked, not scheduled)
- Elder-verification model (standing, lobola-standing, conflict resolution) → `elder_confirmed` state.
- Full blood-path marriage engine (upgrade the advisory).
- Additional culture libraries (Xhosa, Shona, Sotho-Tswana, Akan/matrilineal).
- Web client.
- Full legal/custody layer.
