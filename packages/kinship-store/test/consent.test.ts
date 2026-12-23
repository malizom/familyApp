import { describe, it, expect } from "vitest";
import { KinshipStore } from "../src/index";

describe("POPIA consent", () => {
  it("defaults to not_asked and records granted/declined", () => {
    const store = new KinshipStore();
    const p = store.addPerson({ sex: "female", displayName: "Living person" });
    expect(store.consentState(p.id, "discovery")).toBe("not_asked");

    store.setConsent(p.id, "discovery", "granted");
    expect(store.consentState(p.id, "discovery")).toBe("granted");
    expect(store.getConsent(p.id, "discovery")?.capturedAt).toBeTruthy();

    store.setConsent(p.id, "discovery", "declined");
    expect(store.consentState(p.id, "discovery")).toBe("declined");
  });

  it("livingWithoutConsent lists living subjects who haven't granted — the discovery gate", () => {
    const store = new KinshipStore();
    const living = store.addPerson({ sex: "male", displayName: "Living" });
    const granted = store.addPerson({ sex: "female", displayName: "Granted" });
    const deceased = store.addPerson({ sex: "male", displayName: "Ancestor", deceased: true });
    const placeholder = store.addPerson({ sex: "male", isPlaceholder: true });
    store.setConsent(granted.id, "discovery", "granted");

    const pending = store.livingWithoutConsent("discovery").map((p) => p.id);
    expect(pending).toContain(living.id);
    expect(pending).not.toContain(granted.id); // consented
    expect(pending).not.toContain(deceased.id); // not a living subject
    expect(pending).not.toContain(placeholder.id); // not a real person yet
  });

  it("consents survive a snapshot round-trip", () => {
    const store = new KinshipStore();
    const p = store.addPerson({ sex: "female" });
    store.setConsent(p.id, "tree_inclusion", "granted", "asked at reunion");
    const restored = KinshipStore.fromJSON(store.toJSON());
    expect(restored.consentState(p.id, "tree_inclusion")).toBe("granted");
    expect(restored.getConsent(p.id, "tree_inclusion")?.note).toBe("asked at reunion");
  });
});
