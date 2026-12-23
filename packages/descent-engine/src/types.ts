// Core domain types for the descent engine.
// Deliberately backend- and framework-independent: this package is pure logic
// that runs identically on-device (offline) and server-side (ADR-0004).
// Aligned with docs/design-library/02-data-model.md.

export type Sex = "male" | "female" | "unknown";

export type EdgeType = "genetic" | "lineage" | "rearing" | "legal";

export type UnionType = "marriage" | "ukungena" | "cohabitation";

export type LobolaStatus = "none" | "partial" | "full" | "contested";

export type EndReason = "ongoing" | "death" | "divorce";

/**
 * Trust state of an edge. `user_confirmed` is what capture produces today;
 * `elder_confirmed` is reserved for the phase-2 elder-verification model and
 * is dormant for now. The engine does not read this.
 */
export type ConfirmationState = "unconfirmed" | "user_confirmed" | "elder_confirmed";

/**
 * An affiliation "kind" is a lineage stream. Patrilineal clan ("clan"),
 * matrilineal clan/lineage ("abusua"), and the Akan patrilineal spiritual
 * line ("ntoro") are all kinds. Kept open (string) so new cultures add
 * streams without changing the engine (ADR-0002).
 */
export type AffiliationKind = "clan" | "abusua" | "ntoro" | (string & {});

/** A directly-known lineage fact for a person, e.g. a founder's clan. */
export interface AssertedAffiliation {
  kind: AffiliationKind;
  value: string; // clan / totem / lineage identifier
}

/** A place a person is/was associated with — feeds the diaspora map. */
export interface Place {
  label: string; // town / area, e.g. "Mthatha"
  country?: string;
  lat?: number;
  lng?: number;
  current?: boolean; // where they are now, vs origin/historical
}

export interface Person {
  id: string;
  displayName?: string; // human label for capture/UI; the engine never reads it
  sex: Sex;
  deceased?: boolean; // living people are POPIA data subjects; engine ignores this
  isPlaceholder?: boolean; // unknown-parent stub: a first-class resolvable node
  /** The union under which this person was born/placed; anchors descent. */
  bornUnderUnionId?: string | null;
  /** Directly-known lineage facts (e.g. a founder, or anyone whose clan is known). */
  assertedAffiliations?: AssertedAffiliation[];
  /** Places this person is/was associated with (diaspora map). Engine ignores. */
  places?: Place[];
}

export interface ParentChildEdge {
  parentId: string;
  childId: string;
  type: EdgeType;
  confirmationState?: ConfirmationState; // dormant trust signal; engine ignores it
}

export interface Union {
  id: string;
  partnerAId: string;
  partnerBId: string;
  type: UnionType;
  lobolaStatus: LobolaStatus;
  endReason?: EndReason;
  houseId?: string | null; // izindlu: which house/branch this union anchors (engine ignores it)
  /**
   * For ukungena (levirate): the person on whose behalf the union is formed.
   * Children are regarded as this (usually deceased) person's, so this is the
   * clan-conferring father even though the biological genitor differs.
   */
  onBehalfOfPersonId?: string | null;
}

/** Read-only view of the kinship graph the engine needs. */
export interface GraphStore {
  getPerson(id: string): Person | undefined;
  getUnion(id: string): Union | undefined;
  /** All edges where personId is the child. */
  getParentEdges(childId: string): ParentChildEdge[];
}

/** The computed output for one lineage stream. */
export interface Affiliation {
  kind: AffiliationKind;
  value: string | null; // null => unresolved (e.g. unknown parent)
  source: "asserted" | "derived" | "unresolved";
  provisional: boolean; // true when a customary rule is unsettled (e.g. lobola unpaid)
  via: string[]; // person-id path traversed, for explainability
  note?: string;
}

export interface LineageParentPick {
  parentId: string | null;
  provisional: boolean;
  note?: string;
}

/** One inheritance stream within a culture (e.g. patrilineal clan). */
export interface Stream {
  kind: AffiliationKind;
  /** Pick the parent that confers this stream to `personId`. */
  pickParent(personId: string, graph: GraphStore): LineageParentPick;
}

export interface CultureConfig {
  id: string;
  descentDirection: "patrilineal" | "matrilineal" | "bilateral";
  streams: Stream[];
  /** Kinds the marriage/exogamy taboo applies to (read by the clan-pair advisory). */
  exogamousKinds: AffiliationKind[];
}
