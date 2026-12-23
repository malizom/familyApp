import { describe, it, expect } from "vitest";
import { computeAffiliations, zuluCulture } from "@familyapp/descent-engine";
import { KinshipStore } from "../src/index";

const clan = (store: KinshipStore, id: string) =>
  computeAffiliations(id, zuluCulture, store).find((a) => a.kind === "clan");

describe("unknown-parent placeholder (B4)", () => {
  it("a child whose father is a placeholder has an unresolved, provisional clan", () => {
    const store = new KinshipStore();
    const placeholder = store.addPerson({ sex: "male", isPlaceholder: true });
    const child = store.addPerson({ sex: "male" });
    store.addParentEdge(placeholder.id, child.id, "genetic");

    const c = clan(store, child.id);
    expect(c?.value).toBeNull();
    expect(c?.source).toBe("unresolved");
    expect(c?.provisional).toBe(true);
  });

  it("resolving the placeholder (naming + clan) resolves the child's clan — the seed pays off", () => {
    const store = new KinshipStore();
    const placeholder = store.addPerson({ sex: "male", isPlaceholder: true });
    const child = store.addPerson({ sex: "male" });
    store.addParentEdge(placeholder.id, child.id, "genetic");

    // Later, the unknown father is identified:
    store.updatePerson(placeholder.id, {
      displayName: "Found father",
      isPlaceholder: false,
      assertedAffiliations: [{ kind: "clan", value: "Zulu" }],
    });

    const c = clan(store, child.id);
    expect(c?.value).toBe("Zulu");
    expect(c?.source).toBe("derived");
  });
});
