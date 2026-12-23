# Key Flows (v1)

Status: **skeleton** — each flow is expanded into screens/steps during the design-library build. Listed here so the ticket backlog and data model stay anchored to real user journeys.

## 1. Onboarding (phone-first)
Phone-number OTP → create own Person node → set primary culture (Zulu) → optionally tag own clan/isithakazelo.

## 2. Add a relative
Add Person → choose relationship **type** (genetic / lineage / rearing) → attach to a Union where relevant → set clan if known. Works fully offline.

## 3. Reunion bulk-capture (the seeding wedge)
A fast, low-friction path to add many people in one session, offline, at a gathering — minimal fields, add detail later. Highest-priority capture flow.

## 4. Clan tagging + salutation card
Tag a person's clan → on connection/view, surface the **salutation card** (izithakazelo, with audio where available). The shareable delight moment.

## 5. Clan-pair advisory (ADR-0003)
Pick two people (or "me + someone") → advisory reports shared-clan status + cultural context, reading computed descent only. Advisory, not a verdict.

## 6. Discovery confirm (online)
AI proposes a ranked candidate link → the two users confirm each other → edge becomes `user_confirmed` (never auto-committed; elder confirmation deferred).

## 7. Map view
See family across locations; bridge-node people link clusters.

## 8. Consent (POPIA)
For any living person surfaced to others (esp. discovery), capture/track consent before processing.

## Cross-cutting UX rules
- Belonging view shows lived family honestly (siblings as siblings, foster/step parent as "father").
- Reason-for-arrangement capture is optional and privacy-gated.
- Every destructive or outward action confirms first; nothing auto-commits to descent.
