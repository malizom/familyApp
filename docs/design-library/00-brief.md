# Design Brief — familyApp MVP

## Problem

Western genealogy tools are built around documents (certificates, census, parish records). African lineage is largely oral and clan-based, and the surname is often not the primary identity unit. Oral lineage knowledge is being lost as elders pass, and unknown-lineage situations (unknown fathers, unknown totems, children raised away from their line) are widespread and carry real spiritual and social weight. No incumbent models this natively.

## What v1 is

> A **mobile-first, Zulu-anchored, offline-first** app where family members co-build a shared lineage graph (one node per person; genetic / lineage / rearing edges; union objects; multi-house support), tag clan identity and hear **izithakazelo** salutations, see family on a **global map**, get **AI-proposed connections** they confirm person-to-person, and run a **clan-pair advisory** before relationships. Clan identity is **computed** by a patrilineal descent engine built to accept other cultures later. **No elder verification, no web client, no non-Zulu libraries** in v1. POPIA consent and the descent/belonging presentation split are built in from the start.

## Who it's for (v1)

Zulu families seeding at reunions — three generations in one room, mixed tech-comfort, intermittent/costly connectivity. Younger members are the adoption engine (salutation cards + clan-pair advisory); elders are the knowledge source.

## Success signals (v1)

- A family can capture a multi-generation tree **offline** at a reunion and sync it later without loss.
- A younger user hits the **salutation card** and **clan-pair advisory** moments and shares them.
- The descent engine computes inherited clan correctly across blended/fostered/levirate cases without special-casing.
- At least one **bridge node** (a multi-lineage person) links two family clusters on the map.

## Explicit non-goals (v1)

Elder verification & lobola-standing (phase 2), web client (follows mobile), non-Zulu culture libraries (engine ready, content later), full legal/custody layer, full blood-path marriage engine (advisory only).

## Guiding constraints

- **Belonging drives the UI; descent drives the engine.** Show siblings as siblings and the step/foster parent as "father"; keep clan differences quiet behind the marriage/ancestral features. Avoid "half-/step-" in social views.
- **The system proposes; humans confirm.** AI links are provisional until confirmed; nothing auto-commits to descent.
- **Offline and data-light are non-negotiable** (ADR-0001).
- **POPIA by design** — consent for every living person; *that* a rearing/remarriage link exists is public, *why* is privacy-gated.
