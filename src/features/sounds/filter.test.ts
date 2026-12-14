import { describe, expect, it } from "vitest";
import { buildSound } from "./assetResolver";
import {
  ALL_TAB,
  FAVORITES_TAB,
  searchSounds,
  selectByCategory,
  visibleSounds,
} from "./filter";

const sounds = [
  buildSound({ name: "ambient/cave/cave1", hash: "a1" }),
  buildSound({ name: "block/stone/break1", hash: "b1" }),
  buildSound({ name: "block/stone/step1", hash: "b2" }),
  buildSound({ name: "entity/creeper/say1", hash: "c1" }),
  buildSound({
    name: "ambient/nether/crimson_forest/addition1",
    hash: "d1",
    events: ["ambient.crimson_forest.additions", "ambient.warped_forest.additions"],
  }),
];

describe("searchSounds", () => {
  it("returns the full list for an empty query", () => {
    expect(searchSounds(sounds, "  ")).toHaveLength(sounds.length);
  });

  it("ranks exact label matches above substring matches", () => {
    const results = searchSounds(sounds, "step1");
    expect(results[0]?.name).toBe("block/stone/step1");
  });

  it("matches on category and name", () => {
    const results = searchSounds(sounds, "creeper");
    expect(results.map((s) => s.name)).toContain("entity/creeper/say1");
  });

  it("matches event identifiers that are not present in the asset path", () => {
    const results = searchSounds(sounds, "ambient.warped_forest.additions");
    expect(results.map((sound) => sound.name)).toEqual([
      "ambient/nether/crimson_forest/addition1",
    ]);
  });

  it("excludes non-matching sounds", () => {
    expect(searchSounds(sounds, "zzz")).toHaveLength(0);
  });
});

describe("selectByCategory", () => {
  it("returns the entire library for All", () => {
    expect(selectByCategory(sounds, ALL_TAB, new Set())).toEqual(sounds);
  });

  it("filters by category", () => {
    const results = selectByCategory(sounds, "block", new Set());
    expect(results).toHaveLength(2);
  });

  it("returns favorites for the favorites tab", () => {
    const favorites = new Set(["entity_creeper_say1"]);
    const results = selectByCategory(sounds, FAVORITES_TAB, favorites);
    expect(results.map((s) => s.id)).toEqual(["entity_creeper_say1"]);
  });
});

describe("visibleSounds", () => {
  it("keeps search inside the selected category", () => {
    const results = visibleSounds(sounds, {
      search: "cave",
      category: "block",
      favorites: new Set(),
    });
    expect(results).toEqual([]);
  });

  it("searches the whole library on All", () => {
    const results = visibleSounds(sounds, {
      search: "cave",
      category: ALL_TAB,
      favorites: new Set(),
    });
    expect(results.map((s) => s.name)).toEqual(["ambient/cave/cave1"]);
  });

  it("falls back to category filtering without a query", () => {
    const results = visibleSounds(sounds, {
      search: "",
      category: "entity",
      favorites: new Set(),
    });
    expect(results).toHaveLength(1);
  });
});
