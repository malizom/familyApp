# ADR-0001: Offline-first capture and sync

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** Malizo

## Context

The seeding wedge is family reunions and rural family gatherings, which happen where connectivity is poor or absent. South African mobile data is also costly, so the app must be light on the network. A capture flow that requires a live connection would fail at exactly the moment the app is most valuable (a reunion where three generations are in one room).

## Decision

The app is **offline-first**. Lineage capture (adding people, edges, unions, clan tags, notes) works fully offline against a local store and syncs when connectivity returns. The network is treated as an enhancement, never a prerequisite for capture. Media (audio salutations, map tiles) is cached and downloaded economically, never force-loaded.

## Consequences

- The data layer must be a local-first store with a sync engine, not a thin API client. This constrains the stack choice (see ADR-0004).
- Conflict resolution becomes a real design concern: two relatives may edit the same person offline. Sync must merge by field and surface true conflicts, consistent with the one-node/many-edges model (edges rarely collide; the same person's attributes can).
- Discovery/matching and anything requiring the full graph remain online features; only capture and local viewing are guaranteed offline.
- Testing must include offline → online transitions and partial syncs.

## Alternatives considered

- **Online-only (thin client).** Rejected: breaks the reunion wedge and punishes costly/intermittent data.
- **Offline read, online write.** Rejected: the highest-value moment is *capture* in a low-connectivity setting.
