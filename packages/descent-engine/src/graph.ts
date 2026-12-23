import type {
  GraphStore,
  ParentChildEdge,
  Person,
  Union,
  EdgeType,
} from "./types";

/** A simple in-memory GraphStore — used by tests and as a reference impl. */
export class InMemoryGraph implements GraphStore {
  private people = new Map<string, Person>();
  private unions = new Map<string, Union>();
  private edges: ParentChildEdge[] = [];

  addPerson(p: Person): this {
    this.people.set(p.id, p);
    return this;
  }

  addUnion(u: Union): this {
    this.unions.set(u.id, u);
    return this;
  }

  addEdge(parentId: string, childId: string, type: EdgeType): this {
    this.edges.push({ parentId, childId, type });
    return this;
  }

  getPerson(id: string): Person | undefined {
    return this.people.get(id);
  }

  getUnion(id: string): Union | undefined {
    return this.unions.get(id);
  }

  getParentEdges(childId: string): ParentChildEdge[] {
    return this.edges.filter((e) => e.childId === childId);
  }
}

// ---- Shared helpers used by culture configs ----

/** The biological parent of a given sex, via a genetic edge. */
export function biologicalParentOfSex(
  childId: string,
  sex: "male" | "female",
  graph: GraphStore,
): string | null {
  for (const edge of graph.getParentEdges(childId)) {
    if (edge.type !== "genetic") continue;
    const parent = graph.getPerson(edge.parentId);
    if (parent?.sex === sex) return parent.id;
  }
  return null;
}

/** The partner of a union who has the given sex. */
export function unionPartnerOfSex(
  union: Union,
  sex: "male" | "female",
  graph: GraphStore,
): string | null {
  for (const pid of [union.partnerAId, union.partnerBId]) {
    if (graph.getPerson(pid)?.sex === sex) return pid;
  }
  return null;
}
