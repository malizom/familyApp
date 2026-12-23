# familyApp — mobile client (Expo)

React Native + Expo (TypeScript) client. SDK 58. This is the **offline preview slice**: it runs entirely on-device against in-memory data, with **no backend** (the Azure leg is deferred — see `/docs/adr/0004`).

## What's in this slice

- **Family** — add people, link parents, and watch each person's inherited clan compute live up the lineage. Saved on-device (AsyncStorage) and fully offline. Backed by `@familyapp/kinship-store`, which the descent engine reads from directly.
- **Salutations** — browse Zulu clans and read their izithakazelo, from the seed library (`/data/cultures/zulu`). Each card shows a completeness badge and a "seed, not elder-verified" note.
- **Clan check** — the clan-pair advisory (ADR-0003): pick two clans, see whether they're regarded as clan-kin. Reads computed descent via `@familyapp/descent-engine`; advisory only, never a verdict.

All three work with no network, no auth, no backend. Capture persists locally via AsyncStorage (SQLite + sync is the later upgrade). On your machine, run `npx expo install --fix` once to pin AsyncStorage to the exact SDK-58 version.

## Run it

From the repo root (installs the whole workspace):

```bash
npm install
cd apps/mobile
npm run android   # or: npm run ios   (macOS) / npm run web
```

## How it's wired

- `@familyapp/descent-engine` — pure descent/affiliation logic + the clan-pair advisory.
- `@familyapp/clan-library` — typed loader + view-models over the seed data; this is where the screens get their data and advisory results (and it's unit-tested, so the logic is proven even though the RN shell isn't run in CI).
- `metro.config.js` — monorepo config so Metro resolves the workspace packages and the `/data` seed.

## Deliberate choices (for this slice)

- **No navigation library.** A two-tab `useState` switch in `App.tsx` is enough for two screens; Expo Router (the SDK-58 default) can replace it when screens multiply. The template `AGENTS.md` recommends Expo Router — we're consciously deferring it, not overlooking it.
- **No audio SDK yet.** Salutation audio shows a placeholder; `audioAssetId` is already in the data model, so wiring playback is additive.
- **Stable primitives only** (`View`, `Text`, `ScrollView`, `FlatList`, `Pressable`) to stay robust across SDK changes.

## Verified

`tsc --noEmit` clean, and `expo export` bundles (609 modules) — so module resolution and transpile are proven headlessly. On-device visual QA still needs a simulator/device run on your machine.
