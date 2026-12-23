import { describe, it, expect } from "vitest";
import type { Person } from "@familyapp/descent-engine";
import { findDuplicates } from "../src/index";

const p = (id: string, displayName: string, extra: Partial<Person> = {}): Person => ({
  id,
  displayName,
  sex: "unknown",
  ...extra,
});

describe("findDuplicates", () => {
  it("flags two people with the same name, clan and place", () => {
    const clan: Record<string, string> = { a: "Khumalo", b: "Khumalo" };
    const people = [
      p("a", "Mandla Khumalo", { sex: "male", places: [{ label: "Durban", country: "South Africa" }] }),
      p("b", "Mandla Khumalo", { sex: "male", places: [{ label: "Durban", country: "South Africa" }] }),
    ];
    const hits = findDuplicates(people, { clanOf: (id) => clan[id] ?? null });
    expect(hits).toHaveLength(1);
    expect(hits[0].score).toBeGreaterThan(0.8);
    expect(hits[0].reasons.join(" ")).toMatch(/same name/);
    expect(hits[0].reasons.join(" ")).toMatch(/same clan Khumalo/);
    expect(hits[0].reasons.join(" ")).toMatch(/Durban/);
  });

  it("does not flag unrelated names", () => {
    const people = [p("a", "Mandla"), p("b", "Thandeka")];
    expect(findDuplicates(people)).toHaveLength(0);
  });

  it("disqualifies a pair with different known clans, even with the same name", () => {
    const clan: Record<string, string> = { a: "Mdletshe", b: "Ndlovu" };
    const people = [p("a", "Sipho Dlamini"), p("b", "Sipho Dlamini")];
    expect(findDuplicates(people, { clanOf: (id) => clan[id] ?? null })).toHaveLength(0);
  });

  it("disqualifies a pair with different known sex", () => {
    const people = [p("a", "Sani", { sex: "male" }), p("b", "Sani", { sex: "female" })];
    expect(findDuplicates(people)).toHaveLength(0);
  });

  it("surfaces a shared-name-part pair when the clan also matches", () => {
    const clan: Record<string, string> = { a: "Zulu", b: "Zulu" };
    const people = [p("a", "Sipho Dlamini"), p("b", "Sipho Nkosi")];
    const hits = findDuplicates(people, { clanOf: (id) => clan[id] ?? null });
    expect(hits).toHaveLength(1);
    expect(hits[0].reasons.join(" ")).toMatch(/shared name part/);
  });

  it("ignores placeholders and unnamed people", () => {
    const people = [
      p("a", "Mandla", { isPlaceholder: true }),
      p("b", "Mandla"),
      p("c", ""),
    ];
    expect(findDuplicates(people)).toHaveLength(0);
  });
});
