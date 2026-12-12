import { describe, expect, it } from "vitest";
import { ASSET_BASE_URL } from "@/app/config";
import {
  assetUrl,
  buildSound,
  toCategory,
  toId,
  toLabel,
} from "./assetResolver";

describe("assetUrl", () => {
  it("shards by the first two hash characters", () => {
    expect(assetUrl("1058cf72")).toBe(`${ASSET_BASE_URL}/10/1058cf72`);
  });
});

describe("toId", () => {
  it("replaces slashes with underscores", () => {
    expect(toId("ambient/cave/cave1")).toBe("ambient_cave_cave1");
  });
});

describe("toCategory", () => {
  it("returns the first path segment", () => {
    expect(toCategory("ambient/cave/cave1")).toBe("ambient");
  });

  it("returns the whole name when there is no slash", () => {
    expect(toCategory("click")).toBe("click");
  });
});

describe("toLabel", () => {
  it("title-cases the final segment", () => {
    expect(toLabel("ambient/cave/cave1")).toBe("Cave1");
    expect(toLabel("block/note_block/bass")).toBe("Bass");
    expect(toLabel("foo_bar-baz")).toBe("Foo Bar Baz");
  });
});

describe("buildSound", () => {
  it("derives every display field", () => {
    const sound = buildSound({ name: "ambient/cave/cave1", hash: "abcd1234" });
    expect(sound).toEqual({
      id: "ambient_cave_cave1",
      name: "ambient/cave/cave1",
      label: "Cave1",
      category: "ambient",
      hash: "abcd1234",
      url: `${ASSET_BASE_URL}/ab/abcd1234`,
    });
  });

  it("keeps built event identifiers isolated from later manifest-array changes", () => {
    const events = ["block.note_block.pling"];
    const sound = buildSound({
      name: "block/note_block/bass",
      hash: "abcd1234",
      events,
    });

    events.push("block.note_block.note_block");
    expect(sound.events).toEqual(["block.note_block.pling"]);
  });

  it("preserves official event identifiers from the manifest", () => {
    const sound = buildSound({
      name: "block/note_block/bass",
      hash: "abcd1234",
      events: ["block.note_block.pling", "block.note_block.note_block"],
    });

    expect(sound.events).toEqual(["block.note_block.pling", "block.note_block.note_block"]);
  });
});
