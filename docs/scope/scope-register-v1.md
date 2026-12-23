# Family Lineage Platform — Scope Register v1.0

*Feature button-down for the MVP. Bridges Concept v1.0 → Design Library. Decisions recorded here are locked unless explicitly reopened.*

**Phase position:** concept ✅ → **scope register (this doc)** → design library → implementation.

---

## How to read this

- **Locked decisions** (§1) are settled inputs. The design library builds on them without reopening.
- The **feature register** (§2) assigns every candidate feature a v1 status: **IN**, **OUT** (deferred), or **FLAG** (recommended change awaiting your ratification).
- Anything marked **→ design library** is a decision deliberately pushed to the next phase (architecture, stack, ADRs), not an unresolved gap.

---

## 1. Locked decisions

| ID | Decision | Choice | Consequence |
|---|---|---|---|
| **D1** | MVP anchor group | **Zulu (izithakazelo)** | First clan library = Zulu clan praises/salutations. Descent config = **patrilineal**. House structure (izindlu) is in-scope at data-model level because Zulu families are commonly multi-house. |
| **D2** | Platform strategy | **Mobile-first; web follows** | v1 is a mobile app. Web client deferred to a later release. Stack choice (native vs cross-platform) → design library. |
| **D3** | v1 feature reach | **Lean core + early discovery/matching (A + C)**; marriage check (B) excluded by user, flagged recommend-in | Discovery ships in v1 but produces **user-confirmed provisional** links only (no elder layer). |
| **D4** | Verification model | **Deferred to phase 2** | v1 uses flat trust + user-to-user confirmation. No elder standing, lobola-standing, or conflict-resolution logic in v1. |
| **D5** | *(derived)* Descent engine | Built **pluggable** even though only Zulu ships | Patrilineal rule is the only config in v1, but the engine is written so matrilineal (Akan) and other configs drop in later without a rewrite. |
| **D6** | *(derived)* Trust semantics in v1 | Edges carry a confirmation state: `unconfirmed` / `user-confirmed` | The `elder-confirmed` state and "verified by" weight exist in the schema but are dormant until phase 2. |

---

## 2. v1 MVP feature register

### Core identity & graph
| # | Feature | v1 | Notes |
|---|---|---|---|
| 2.1 | One-node-per-human; "tree" is a *view* | **IN** | Foundational. No person is ever duplicated across trees. |
| 2.2 | Typed relationship edges — **genetic** + **rearing/household** | **IN** | The two everyday edges. |
| 2.3 | **Lineage/clan-conferring** edge | **IN** | Needed because Zulu patrilineal descent + lobola can place a child in the father's line; drives the descent engine. |
| 2.4 | **Legal** edge (statutory guardian) | **OUT** | Kept as a simple optional attribute, not a full layer, in v1. Full Children's-Act separation → phase 2. |
| 2.5 | **Union object** (type, lobola status, start/end, end-reason) | **IN** | Anchors descent so clan is immutable to later marital transitions; handles blended families and ukungena at data level. |
| 2.6 | Multi-house support (izindlu) | **IN (data model)** | Zulu-specific; each wife anchors a house. UI for houses may be minimal in v1 but the model supports it. |
| 2.7 | Unknown-parent **first-class resolvable placeholder** | **IN** | Required to make discovery meaningful — the unknown node is the seed a match resolves. |

### Cultural layer (the hero content)
| # | Feature | v1 | Notes |
|---|---|---|---|
| 2.8 | Descent-rule engine — **patrilineal (Zulu) config** | **IN** | Computes inherited clan from parentage + union + culture rule. Pluggable (D5). |
| 2.9 | Clan / **izithakazelo** library | **IN** | Zulu clan praises + salutations. The content centerpiece. |
| 2.10 | **Salutation card** with audio | **IN** | Surfaces on connection; clan praises as audio. Core delight feature. |
| 2.11 | Global **diaspora map** | **IN** | Plots family locations; bridge-node people link clusters. |

### Discovery (per D3 choice C)
| # | Feature | v1 | Notes |
|---|---|---|---|
| 2.12 | AI link-hypothesis engine (name + clan + place + dates) | **IN** | Proposes ranked candidate links. Never auto-commits. |
| 2.13 | Discovery confirmation flow | **IN** | The two connecting users confirm each other → `user-confirmed`. Elder confirmation deferred. |
| 2.14 | Bridge-node seeding for further matches | **IN** | Multi-lineage people used as high-value match seeds. |
| 2.15 | **Marriage / clan compatibility check** | **FLAG — recommend IN** | User chose out. Recommend in: density-independent, strongest adoption hook, cheap (two tests: traced blood-path + shared totem). Awaiting ratification. |

### Trust, privacy & consent
| # | Feature | v1 | Notes |
|---|---|---|---|
| 2.16 | **POPIA consent flows** for living persons | **IN (non-negotiable)** | Every living data subject, especially anyone surfaced by discovery. Core architecture. |
| 2.17 | Privacy-gating of *reason-for-arrangement* | **IN** | *That* a rearing/remarriage link exists is public; *why* (death, hardship) is optional and gated. |
| 2.18 | Belonging-vs-descent presentation split | **IN** | UI shows siblings as siblings / stepfather as "father" (lived truth); engine reads descent quietly. Avoid "half-/step-" in social views. |

### Deferred to phase 2+ (explicit, not gaps)
| # | Feature | v1 | Notes |
|---|---|---|---|
| 2.19 | Elder-verification model (standing, lobola-standing, conflict resolution) | **OUT** | D4. The whole trust-authority layer. |
| 2.20 | Additional culture libraries (Xhosa, Shona, Sotho-Tswana, **Akan/matrilineal**) | **OUT** | Engine is ready (D5); content + configs added later. |
| 2.21 | Web client | **OUT** | D2 — follows mobile. |
| 2.22 | Full legal/custody layer | **OUT** | 2.4. |

---

## 3. Platform & non-functional decisions

| Area | v1 position |
|---|---|
| Primary platform | **Mobile-first** (locked, D2). |
| **Offline-first capture** | **Required.** Reunions and rural family gatherings — the seeding wedge — happen where connectivity is poor. Capture must work offline and sync later. → design-library ADR. |
| **Data-cost sensitivity** | SA mobile data is costly; the app must be light (audio salutations cached/optional-download, map tiles economical). → design-library ADR. |
| Stack (native vs cross-platform), architecture, API core, auth, hosting, DB | **→ design library** (ADRs). Not decided here. |
| POPIA technical implementation (consent records, data-subject rights, retention) | Principle locked (2.16); mechanics → design library. |

---

## 4. Derived requirements & risks

- **R1 — Cold-start / discovery density (open scope question).** Shipping discovery (C) without the marriage check (B) front-loads the one density-dependent feature and omits the density-independent one. **Mitigation on the table:** ratify B into v1 (see 2.15). If B stays out, discovery needs a seeding plan strong enough to reach density fast (see R2).
- **R2 — Seeding plan.** Zulu reunions are the wedge. A single large family/clan reunion onboarded together is the fastest route to the local density discovery needs. Worth designing an onboarding path for "reunion day" bulk capture.
- **R3 — Verification deferral.** With elder trust in phase 2, v1 links are provisional. Acceptable, but the UI must not imply certainty — a provisional link reads as provisional.
- **R4 — Lobola status ambiguity** carries into the union object (2.5) even without the standing model: the field must allow `none/partial/full/contested` so descent computation degrades gracefully.

---

## 5. MVP boundary — what v1 *is*

> A **mobile-first Zulu-anchored** app where family members co-build a shared lineage graph (one node per person, typed edges, union objects, multi-house support), tag clan identity and hear **izithakazelo** salutations, see family on a **global map**, and receive **AI-proposed connections** they confirm person-to-person. Clan identity is **computed** by a patrilineal descent engine built to accept other cultures later. **No elder verification, no web client, no non-Zulu libraries** in v1. POPIA consent and the descent/belonging presentation split are built in from the start.

---

## 6. Handoff to the design library (next phase)

Once this register is ratified, the design-library phase produces, per your method:

- **Brief** — problem, MVP boundary (§5), success signals.
- **Architecture** — mobile-first client, shared API/data core, offline-sync strategy, auth, hosting (ADRs).
- **Data model** — ERD for Person node, typed Edges, Union object, House, Clan/salutation library, Unknown-placeholder, Consent records; the descent-rule engine interface.
- **ADRs** — stack choice; descent-engine design; matching/hypothesis approach; offline-first; POPIA consent & data-subject rights; audio/media handling.
- **Flows** — onboarding, add-relative, clan-tagging, salutation card, discovery-confirm, reunion bulk-capture, consent.
- **Tickets** — implementation backlog derived from the above.

---

## Open items to ratify

1. **2.15 — fold the marriage/clan compatibility check into v1?** (Recommended.)
2. Confirm **offline-first** and **data-cost-light** as hard v1 constraints (§3) — they shape the stack ADR.
3. Confirm multi-house (izindlu) UI depth for v1 — full UI, or data-model support with minimal UI?

*Everything else above is locked. On your ratification of these three, we move to the design library.*
