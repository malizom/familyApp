# Data Model (v1 draft)

Status: **draft** — entities and relationships are settling; physical schema (tables, types, indexes) is finalised once ADR-0004 (stack) is accepted. This is the conceptual model that the stack must serve.

## Principles (from Concept §2–§6)

- **One node per human.** A person is never duplicated across trees; a "tree" is a filtered traversal.
- **Edges are typed.** The four parent-relationship layers are distinct relationships, not one with a flag.
- **Unions are first-class objects**, so clan is immutable to the parents' later marital transitions.
- **Descent is computed, not stored** as a free field (ADR-0002).

## Core entities

### Person
The single node for one human.
- `id`
- `display_name`, `given_names`, `known_as`
- `sex` / `gender` (nullable; affects descent traversal in patrilineal/matrilineal rules)
- `birth_date` (nullable, partial dates allowed), `death_date` (nullable)
- `is_living` (drives POPIA consent requirements)
- `is_placeholder` (true for an unknown-parent stub — a **first-class resolvable node**, not a blank)
- `primary_culture` (FK → Culture; selects the descent config)
- `location` (current/known places → feeds the map; a person may have several over time)
- audit: `created_by`, `created_at`, `updated_at`, `sync_state`

### ParentChildEdge
A typed directed edge from a parent Person to a child Person. **Type is the key field:**
- `parent_id`, `child_id`
- `type` ∈ { `genetic`, `lineage` (clan-conferring), `rearing`, `legal` }
- `governing_union_id` (nullable FK → Union; which union this lineage/legal placement derives from)
- `confirmation_state` ∈ { `unconfirmed`, `user_confirmed` }  *(the `elder_confirmed` state exists but is dormant until phase 2)*
- `ritual_confirmed` (bool; for `rearing` — e.g. imbeleko incorporation)
- `reason` (nullable, **privacy-gated** — death/hardship etc.; *that* the edge exists is public, *why* is gated)

> A person typically has overlapping edges that coincide (genetic == lineage == rearing). They diverge in fostering, blended, and levirate cases — which is the whole point.

### Union
A first-class relationship between adults; anchors descent.
- `id`
- `partner_a_id`, `partner_b_id`
- `type` ∈ { `marriage`, `ukungena` (levirate), `cohabitation` }
- `lobola_status` ∈ { `none`, `partial`, `full`, `contested` }  *(drives the lineage-parent choice; see descent engine)*
- `house_id` (nullable FK → House; which izindlu house this union/wife anchors)
- `start_date`, `end_date`, `end_reason` ∈ { `ongoing`, `death`, `divorce` }

### House (izindlu)
A branch within a (possibly polygamous) family; each wife anchors a house.
- `id`, `family_id`, `label`, `rank` (great house / right-hand house etc., nullable)

### Culture
The descent configuration (ADR-0002).
- `id`, `name` (v1: Zulu)
- `descent_direction` ∈ { `patrilineal`, `matrilineal` }
- `lobola_rule`, `levirate_rule` (how union facts reassign the lineage parent)
- has many → ClanLibraryEntry

### ClanLibraryEntry
- `id`, `culture_id`, `clan_name` (isibongo), `salutation` (izithakazelo text), `audio_asset_id` (nullable), `totem` (nullable), `taboos` (nullable)

### Consent (POPIA)
One record per living data subject per processing purpose.
- `id`, `person_id`, `purpose` (e.g. `discovery_matching`), `state`, `captured_by`, `captured_at`, `evidence`

## Derived (not stored as editable fields)

- **InheritedClan(person)** → computed by the DescentEngine from lineage parentage + governing union `lobola_status` + culture `descent_direction`. Returns a **set** of typed lineage affiliations (supports Akan abusua + ntoro later). Read-only; the clan-pair advisory reads this and nothing else.

## Open model questions

- Partial/fuzzy dates representation.
- How a person's multiple locations over time are modelled for the map (history vs current).
- Representing lobola when `contested` so descent degrades gracefully rather than erroring (ADR hook: scope register R4).
