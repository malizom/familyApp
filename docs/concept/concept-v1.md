# Family Lineage Platform — Concept Document v1.0

*Working title: TBD. An African-first genealogy and kin-discovery platform.*

---

## 1. Concept in one paragraph

A family-lineage platform that lets people build and confirm their family lines, discover relatives they didn't know they had as the network grows, and see where in the world their family sits on a global map. Its differentiator is that it treats **African kinship as the primary model rather than a bolt-on**: clan names and totems are first-class identity, salutations are built in, and the data model is designed from the ground up for the realities of African family life — kinship fostering, blended families, polygamous houses, matrilineal descent, bridewealth, and lineage that is carried orally rather than in documents.

---

## 2. The problem and the opportunity

Western genealogy tools (Ancestry, MyHeritage, etc.) are built around **documents** — birth certificates, census records, immigration manifests, parish registers. African lineage is largely **oral and clan-based**, and in many cultures the surname is not even the primary unit of identity. Among the Xhosa, for example, the clan name (isiduko) is considered more important than the surname and is the first thing people exchange on meeting.

That gap is the moat. A platform that encodes clan logic, oral-tradition verification, and African family structures natively does something the incumbents structurally cannot. It is also culturally *needed*: oral lineage knowledge is being lost as elders pass, and unknown-lineage problems (unknown fathers, unknown totems, children raised away from their line) are widespread and carry real spiritual and social weight.

**The three hard problems, in order of difficulty:**

1. **Trust / verification.** Crowd-sourced trees decay — people guess, duplicate, and mis-link. Oral tradition solves this through elders who validate lineage; the platform mirrors that.
2. **"Finding each other" is a graph-merge problem.** Discovery only fires when two independently built trees describe the same ancestor. It requires a matching engine plus human confirmation, and only works at density — which shapes go-to-market.
3. **Privacy and consent for living people.** POPIA applies to every living person recorded, especially in the matching feature. Consent must be core, not an afterthought.

---

## 3. First principles

These are the design commitments that everything else follows from.

1. **Belonging is additive, not substitutive.** The Western adoption model severs the tie to birth parents and replaces it. Across African kinship, a child who is raised by an aunt, uncle, or grandmother almost always *gains* a family without losing one. Build for addition; treat severance as the rare special case.
2. **One human is one node. A "family tree" is a *view*, not a container.** A person is never duplicated across trees. They are a single node with multiple typed relationship-edges, and each "tree" is a filtered traversal of the shared graph. This is what makes multi-lineage people representable — and it quietly solves duplication decay.
3. **Identity is natively multi-dimensional.** The cultures themselves already store more than one lineage fact per person (the Akan run a matrilineal blood-clan and a patrilineal spirit-line simultaneously). The schema must hold several lineage facts per person without forcing them to agree.
4. **Descent is computed by rule; belonging is conferred by people.** No single "clan" field. See §4.
5. **The system suggests; humans (and elders) confirm.** Especially for anything with spiritual or marital stakes, the AI proposes and never asserts.

---

## 4. The core distinction: descent vs. belonging

This is the conceptual heart of the platform. Every kinship system we examined keeps **two different facts** separate and never collapses them into one field:

- **Descent fact** — blood/lineage-law based, fixed at or near birth, *not chooseable by anyone*. It is *computed* from a rule, not declared. This is what the marriage-compatibility engine reads.
- **Belonging fact** — social and ritual, *conferrable*, and potentially plural. This is who raised you, whose home you belong to, whose reunion you attend. It is conferred by a family through ritual and witnessed by elders.

The apparent "conflict" between a genetic line and a rearing line is therefore **not a conflict to resolve** — it is two different fact-types the culture deliberately keeps apart. A person can *carry* one clan (descent) and *live inside* another (belonging), and both are true.

### The four relationship layers

Blended and fostered families require **four** distinct parent-relationship types per person, not two:

| Layer | What it captures | Who/what sets it |
|---|---|---|
| **Genetic** | Biological parentage (the DNA fact) | Biology |
| **Lineage / clan-conferring** | Who the customary system counts as parent for descent | Customary law — usually the genetic parent, but bridewealth and levirate can reassign it |
| **Rearing / household** | Who actually raised the child | The rearing family; can be ritually confirmed |
| **Legal** | Statutory guardian/parent | The Children's Act and family-law processes |

These usually coincide. The whole point is that when they *don't*, the platform can still represent the person honestly and answer high-stakes questions (marriage, ancestral belonging) correctly.

---

## 5. The descent rule is pluggable per culture

Descent direction is **a property of the clan/culture, not hardcoded logic**, because the systems genuinely differ:

- **Patrilineal** (clan follows the father's line): Xhosa (isiduko), Zulu (isibongo / izithakazelo), Shona (mutupo / chidawo), Ndebele, Sotho–Tswana (seboko).
- **Matrilineal** (clan follows the mother's line): Akan (abusua). Note the Akan also carry a *patrilineal* spiritual line (ntoro) at the same time — a live proof that identity is multi-stream.

So "compute the descent clan" reads three inputs: **biological/lineage parentage + the governing union's bridewealth status + the culture's descent direction.**

---

## 6. Unions as first-class objects

Marital transitions (remarriage after death or divorce, levirate, cohabitation) are handled by modelling the **union itself as an object**, not merely an edge between two adults.

A union carries: **type** (marriage / ukungena / cohabitation), **lobola/bridewealth status** (none / partial / full / contested), **start**, **end**, and **end-reason** (death, divorce).

A child's descent clan is *derived* and anchored to the union they were born or affiliated under. This yields a critical property for free:

> **Clan is immutable to the parents' later marital transitions.** Remarriage, divorce, and death never rewrite a child's descent clan. Each new union is simply a new object with new belonging edges. Remarriage is additive, exactly like fostering.

Worked cases:

- **Mother remarries after the father dies** — if bridewealth was paid for the first marriage, the children keep the *deceased* father's clan even while raised in the stepfather's home. The stepfather's own children with that mother carry *his* clan. Result: half-siblings under one roof with different descent clans and different totems. This is correct, not an error.
- **Father remarries** — the stepmother adds a household/belonging edge; the child never inherits her clan.
- **Divorce** — the children's clan does not change with the parents' marital status; if bridewealth was paid and not returned, affiliation stays with the father's line regardless of physical custody.

Bridewealth is the load-bearing variable here: paying it is widely understood to make the children members of the father's lineage and clan. Because lobola is often **partial, informal, contested, or undocumented**, the union's `lobola status` field must support ambiguity, and asserting it becomes a question of *standing* (see §8).

---

## 7. Clan as ritually conferred, not merely inherited

Belonging is established through **ritual**, which is the mechanism that lets a rearing family bring a child into its ancestral fold. In Nguni practice the imbeleko ceremony introduces a child to the clan, the ancestors, and the elders — and importantly it can be performed for an *adult* newcomer, and has a variant that combines the maternal and paternal families.

Design consequence: a **belonging edge can carry a "ritually confirmed" flag** and an elder-verification weight. This is where the uncle who raised you is truthfully "father," and where a fostered child's incorporation into a household is recorded as a real, witnessed event rather than an informal note.

The stakes are spiritual, not administrative. In Shona practice, families sometimes *shun* adoption for fear of inheriting a child with an unknown totem and unknown ancestral spirits. Getting clan attribution wrong is therefore a spiritual harm, which is exactly why the AI must never *assign* clan (see §10).

---

## 8. Trust and verification (the elder model)

Crowd-sourced trees decay; oral tradition's answer is **elders who validate lineage**. The platform mirrors this: connections carry a **"verified by" weight** rather than being flat data.

Elder/family-head confirmation is now load-bearing in **four** places:

1. Confirming belonging / ritual incorporation.
2. Resolving unknown-parent placeholders.
3. Confirming AI-proposed link hypotheses.
4. Asserting a union's bridewealth status (lobola standing).

**Open design questions (parked for the next working session):**

- Who counts as an elder *with standing* for a given person or lineage?
- How is that authority represented in the graph?
- What happens when two claimed elders disagree?
- Lobola standing specifically: who may assert that bridewealth was/wasn't paid, and how are competing claims resolved?

---

## 9. The marriage / compatibility engine

Because most of these cultures forbid marriage within one's own clan/totem (clan-mates are considered kin regardless of distance), "can we marry?" is a real, high-intent question the platform answers instantly once clans are recorded. It is likely the single strongest reason for younger users to adopt.

**The engine runs two independent tests and keys on descent + blood, never on household:**

1. **Traced blood-path test** — is there a shared ancestor within N generations? (Catches same-mother half-siblings across blended homes.)
2. **Shared descent-clan/totem test** — do they share an inherited clan/totem? (Catches the cultural prohibition even with no known blood path.)

Blended families scramble co-residence as a signal — half-siblings with different totems, unrelated stepchildren in one home, and distant strangers who share a totem and are therefore "siblings" for the taboo. **Household proximity is irrelevant to both tests.** The engine must read the descent layer, never the belonging layer.

---

## 10. The AI layer (link discovery and permutations)

The AI's role is **bounded to proposing, never asserting.** Given the descent/belonging split, it generates candidate links as **ranked hypotheses** — e.g. "this unknown father is likely node X (0.72)"; "given the salutation, region, and surname cluster, the inherited isiduko is probably Y." Each hypothesis is:

- routed to elder/family verification,
- never auto-committed to the descent field,
- held as **provisional and visibly flagged** until a human with standing confirms it.

High-value applications:

- **Unknown-parent resolution.** A fully populated rearing tree with one blank genetic branch is a solvable equation. Resolving it — reconnecting someone to an unknown biological line — is the most powerful moment the platform can produce. The unknown node is modelled as a **first-class, resolvable placeholder**, not a blank.
- **Bridge nodes.** A person straddling two lineages in two regions links two geographic clusters that otherwise look unrelated. Multi-lineage people literally stitch the network together and are prime seeds for further permutations.
- **Graph merge.** Discovery fires when two independent trees describe the same ancestor; the matching engine works on name + clan + place + dates, plus human confirmation. It only produces real "you're related to X" moments **at density**, which is why discovery cannot lead the product (see §13).

---

## 11. Privacy, consent, and the legal boundary

- **POPIA.** Every living person recorded is a data subject, most acutely in the matching feature. Consent flows are core architecture, not an afterthought.
- **Keep the legal layer separate and unopinionated.** Modern South African law has diverged from customary allocation — paternity, maintenance, and guardianship run through the Children's Act on best-interests grounds, children are fully recognised regardless of the parents' marriage, and practices like ukungena have largely lost legal effect (with ukungenwa being challenged as unconstitutional). **The platform must never present a customary lineage assignment as legal custody.** Record the legal edge separately, or the product implies legal facts it has no standing to assert.
- **Reason-for-arrangement is privacy-gated.** *That* a rearing or remarriage link exists is easy and public to capture. *Why* (death, abandonment, hardship) is optional, sensitive, and shown to few.

---

## 12. Sensitivity and UX principles

- **The belonging layer drives what people see; the descent layer drives what the engine sees.** Render siblings as siblings and the stepfather as "father" — the lived family, told honestly — while the descent layer quietly holds the clan differences that only the marriage check and ancestral features need.
- **Avoid "half-" and "step-" language in social presentation.** In most of these families you would never say half-brother out loud; he is simply your brother.
- **Delight, done correctly.** A "salutation card" that surfaces when you connect with a relative — clan praises, ideally as audio — is both a joy and culturally correct.
- **Loss is woven through the data.** Death and divorce sit behind many transitions; handle their capture gently.

---

## 13. Product sequencing and go-to-market

Discovery is worthless at low density, so **do not lead with it.**

**MVP (go deep on one group first):**
- Co-built family tree on the one-node/many-edges model.
- Clan/totem tagging with the descent-rule config for that culture.
- Salutation library (with audio) for that culture.
- A simple diaspora / global family map.
- Seeded in **one clan or region**, using **family reunions as the wedge** (a natural moment of dense, motivated, co-present family data).

**Phase 2 (once the graph is dense):**
- Matching / discovery engine.
- Elder verification workflow.
- AI permutation and unknown-parent resolution.

The clan mechanics differ enough between groups (patrilineal Nguni vs. patrilineal Shona vs. matrilineal Akan) that the MVP should master **one** system before going wide.

---

## 14. Open decisions

1. **MVP anchor group** — Zulu, Xhosa, or Shona? (Determines the first clan-content library and descent config.)
2. **Elder verification model** — standing, representation in the graph, and conflict resolution between elders.
3. **Lobola standing** — how partial/contested/undocumented bridewealth is represented and who may assert it. (Converges with #2.)
4. **Clan-content library structure** — schema for clans, totems, salutations/praises, taboos, descent direction, and audio.
5. **Product name and brand.**

---

## Appendix A — Cultural reference notes

Grounding notes from research, to inform the clan-content library and the descent-rule engine. Paraphrased; sources listed in Appendix B.

- **Xhosa (iziduko).** Patrilineal clan names tracing to a specific male ancestor; considered more important than surnames and exchanged as the highest form of respect on meeting. Marriage within the same clan is prohibited. The imbeleko ceremony introduces a child to the ancestors and clan.
- **Zulu (izithakazelo / isibongo).** Patrilineal clan praises and salutations; shares the imbeleko ritual, including a version applicable to newcomers and one combining maternal and paternal families.
- **Shona (mutupo / chidawo).** Patrilineal totem plus sub-clan praise name; a child takes the father's mutupo and chidawo; same-totem people are treated as siblings and may not marry. Unknown-totem and adoption anxieties are documented and spiritually weighted.
- **Sotho–Tswana (seboko).** Totem-based clan identity; exogamous logic similar to the above.
- **Akan (abusua + ntoro).** Matrilineal clan (abusua) inherited through the mother — the child belongs to the mother's clan from birth — running alongside a patrilineal spiritual essence (ntoro). Eight major matriclans; clan is exogamous; the clan head (abusua panyin) is spiritual and physical representative. This is the key non-patrilineal case the descent engine must support.
- **Levirate / ukungena (Nguni, Sotho).** A widow is joined by a brother or near male relative of the deceased "on behalf of" the dead husband; children are regarded as the deceased's, preserving his lineage. Largely without legal effect today, and constitutionally contested — hence the strict separation of the customary and legal layers.
- **Bridewealth / lobola (bogadi, etc.).** Widely understood to make the children members of the father's lineage and clan; often ties custody to the father's family; frequently partial or contested in practice.

## Appendix B — Sources consulted

Cultural and legal grounding drew on: SciELO South Africa (Xhosa attitudes to adoption; the legal character of ancillary customary marriages); Wikipedia (Xhosa clan names, Akan clans, Ukungenwa, Levirate marriage); Grocott's Mail and the Berkley Center (imbeleko); a UKZN dissertation on Zulu ceremonies (imbeleko for newcomers; maternal/paternal combining variant); Encyclopedia.com / everyculture.com and the Sankofa Digital Heritage Library (Akan mogya/abusua and ntoro); ZimbOriginal and Nhaka yeVaShona / Shona history sources (mutupo, chidawo, adoption and unknown-totem concerns); the De Jure Law Journal and ResearchGate (ukungena's legal status and constitutional critique); and bridewealth/lobola sources including Goldman Schultz, threestreamsmedia, and Harusi Hub. Specific claims should be re-verified against primary customary-law and anthropological sources before any are encoded as platform rules.

---

*End of v1.0. Next session: resolve the elder-verification and lobola-standing model (Open Decisions #2 and #3), then select the MVP anchor group (#1).*
