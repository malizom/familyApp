import { describe, it, expect } from "vitest";
import {
  listClans,
  getClan,
  salutationLines,
  advisoryBetweenClans,
} from "../src/index";

describe("clan library loader", () => {
  it("loads the Zulu seed clans", () => {
    const clans = listClans();
    expect(clans.length).toBe(8);
    expect(clans.map((c) => c.clanName)).toContain("Zulu");
  });

  it("returns full izithakazelo for the Zulu clan", () => {
    const zulu = getClan("Zulu");
    expect(zulu?.completeness).toBe("full");
    expect(zulu?.izithakazelo[0]).toBe("Ndabezitha");
    expect(zulu?.izithakazelo.length).toBeGreaterThan(10);
  });

  it("resolves a clan by alias", () => {
    expect(getClan("Shenge")?.clanName).toBe("Buthelezi");
    expect(getClan("Mvelase")?.clanName).toBe("Mthembu");
  });

  it("exposes salutation lines for a clan", () => {
    expect(salutationLines("Mthembu")).toContain("Nodumehlezi kaMenzi");
  });
});

describe("clan-pair advisory via the library", () => {
  it("flags a same-clan pair", () => {
    const r = advisoryBetweenClans("Zulu", "Zulu");
    expect(r.shareClan).toBe(true);
    expect(r.message).toMatch(/may not marry/i);
  });

  it("clears a different-clan pair", () => {
    expect(advisoryBetweenClans("Zulu", "Ndlovu").shareClan).toBe(false);
  });
});
