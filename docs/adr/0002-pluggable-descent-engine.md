# ADR-0002: Pluggable per-culture descent engine

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** Malizo

## Context

"Which clan does this person carry?" is answered differently by different cultures. Nguni (Zulu, Xhosa) and Shona are **patrilineal** — clan follows the father's line. Akan is **matrilineal** — clan follows the mother's line, and additionally carries a separate patrilineal spiritual line (ntoro). Bridewealth (lobola) and levirate (ukungena) can reassign the lineage parent away from the biological one. If the descent rule is hardcoded to patrilineal logic, adding Akan (or any matrilineal group) later means a rewrite.

The MVP ships **Zulu only**, but the engine must not assume Zulu.

## Decision

Descent clan is **computed, never stored as a free field**. A `DescentEngine` takes three inputs — biological/lineage parentage, the governing union's bridewealth status, and the **culture's descent direction** — and returns the inherited clan(s). Descent direction and the conferral rules are a **per-culture config/plugin**, set when a culture's clan library is authored. v1 registers one config (Zulu, patrilineal); further configs (Xhosa, Shona, Sotho-Tswana, Akan/matrilineal) drop in without touching the engine.

## Consequences

- The engine interface is defined now; only the Zulu config is implemented in v1.
- Descent is derived output, so it stays consistent automatically as parentage/union facts change — and it is the **only** clan value the marriage check reads (see ADR-0003).
- A culture config must express: descent direction, how lobola status affects the lineage-parent choice, and levirate handling.
- Multi-stream identity (e.g. Akan abusua + ntoro) must be representable: the engine returns a set of typed lineage affiliations, not a single string.

## Alternatives considered

- **Single hardcoded patrilineal rule.** Rejected: guarantees a rewrite when Akan or Venda/Tonga matrilineal cases arrive.
- **Store clan as a user-entered field.** Rejected: self-declaration of descent is culturally wrong and breaks the marriage check; clan is a consequence of lineage facts, not an opinion.
