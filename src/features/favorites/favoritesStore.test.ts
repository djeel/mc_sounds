import { beforeEach, describe, expect, it } from "vitest";
import { favoritesStore } from "./favoritesStore";

beforeEach(() => {
  // Reset to a known empty state between tests.
  for (const id of [...favoritesStore.getSnapshot()]) {
    favoritesStore.toggle(id);
  }
});

describe("favoritesStore", () => {
  it("toggles ids on and off", () => {
    favoritesStore.toggle("a");
    expect(favoritesStore.has("a")).toBe(true);
    favoritesStore.toggle("a");
    expect(favoritesStore.has("a")).toBe(false);
  });

  it("returns a new snapshot reference on change", () => {
    const before = favoritesStore.getSnapshot();
    favoritesStore.toggle("b");
    expect(favoritesStore.getSnapshot()).not.toBe(before);
  });

  it("notifies subscribers", () => {
    let calls = 0;
    const unsubscribe = favoritesStore.subscribe(() => {
      calls += 1;
    });
    favoritesStore.toggle("c");
    expect(calls).toBe(1);
    unsubscribe();
    favoritesStore.toggle("c");
    expect(calls).toBe(1);
  });

  it("prunes ids that are no longer valid", () => {
    favoritesStore.toggle("keep");
    favoritesStore.toggle("drop");
    favoritesStore.prune(new Set(["keep"]));
    expect(favoritesStore.has("keep")).toBe(true);
    expect(favoritesStore.has("drop")).toBe(false);
  });
});
