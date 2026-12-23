# Culture data (clan / salutation libraries)

Seed content for the per-culture clan libraries that feed the descent engine (`packages/descent-engine`) and the salutation card (ticket C3). One folder per culture.

## Provenance discipline (read before adding data)

This is **cultural heritage**, so the rules are strict:

1. **Nothing is invented.** Every praise line comes from a cited public source and is stored verbatim. If a line can't be sourced, it isn't added.
2. **Everything is seed-unverified.** Izithakazelo wording, length and order vary by family and region. Each entry carries `verificationStatus: "seed-unverified"` and a `completeness` flag until a family elder confirms it. This mirrors the platform's own elder-verification model (phase 2) — the data respects the same discipline the product preaches.
3. **Sources are recorded** per entry so any claim can be traced and corrected.

## Files

| Path | Contents |
|---|---|
| `zulu/clans.json` | Zulu (izithakazelo). 8 seed clans: Zulu, Mthembu, Buthelezi (full); Khumalo (partial); Ndlovu, Mkhize, Dlamini, Cele (praise-names). |

## Entry schema

See `meta.schema` inside each `clans.json`. Each entry has: `clanName`, `aliases`, `izithakazelo` (verbatim lines), optional per-line `meanings`, `completeness` (`full` / `praise-names` / `partial`), `verificationStatus`, `audioAssetId` (null until a recording is attached — maps to `ClanLibraryEntry.audio_asset_id` in the data model), and `sources`.

## How this is used

- The **descent engine** matches on `clanName` (the exogamous `clan` kind for Zulu) — see ADR-0002/0003.
- The **salutation card** (C3) renders the `izithakazelo` lines and, later, plays `audioAssetId`.
- As density and elders arrive (phase 2), `verificationStatus` flips to confirmed and `completeness` fills in; the schema already carries those states.

## Still to do

- Expand partial/praise-names entries to full izithakazelo from reliable sources.
- Add per-line meanings where available.
- Attach audio recordings.
- Elder verification workflow (phase 2) to move entries off `seed-unverified`.
