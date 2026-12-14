import { describe, expect, it } from "vitest";
import { buildSoundEventMap } from "./update-sounds.mjs";

// Extracted from Mojang's 26.4 minecraft/sounds.json asset
// SHA-1: 47dd42d1c6987234530b4efc0d44d3c3eaebd7c7
const officialSounds = {
  "block.sweet_berry_bush.pick_berries": {
    sounds: ["item/sweet_berries/pick_from_bush1", "item/sweet_berries/pick_from_bush2"],
    subtitle: "subtitles.block.sweet_berry_bush.pick_berries",
  },
  "block.cave_vines.pick_berries": {
    sounds: [{ name: "block.sweet_berry_bush.pick_berries", type: "event" }],
    subtitle: "subtitles.block.sweet_berry_bush.pick_berries",
  },
  "block.note_block.imitate.creeper": {
    sounds: [{ name: "entity.creeper.primed", pitch: 0.5, type: "event" }],
    subtitle: "subtitles.entity.creeper.primed",
  },
  "entity.creeper.primed": {
    sounds: ["random/fuse"],
    subtitle: "subtitles.entity.creeper.primed",
  },
  "block.anvil.break": {
    sounds: ["dig/stone1", "dig/stone2", "dig/stone3", "dig/stone4"],
    subtitle: "subtitles.block.generic.break",
  },
  "block.stone.break": {
    sounds: ["dig/stone1", "dig/stone2", "dig/stone3", "dig/stone4"],
    subtitle: "subtitles.block.generic.break",
  },
  "entity.baby_cat.ambient": {
    sounds: [{ name: "mob/cat/baby_cat/ambient1", pitch: 0.75 }],
    subtitle: "subtitles.entity.baby_cat.ambient",
  },
  "entity.baby_cat.purreow": {
    sounds: [{ name: "entity.baby_cat.ambient", type: "event" }],
    subtitle: "subtitles.entity.baby_cat.ambient",
  },
};

describe("buildSoundEventMap", () => {
  it("maps string and object file entries and resolves official event references", () => {
    const map = buildSoundEventMap(officialSounds);
    expect(map.get("item/sweet_berries/pick_from_bush1")).toEqual([
      "block.cave_vines.pick_berries", "block.sweet_berry_bush.pick_berries",
    ]);
    expect(map.get("random/fuse")).toEqual([
      "block.note_block.imitate.creeper", "entity.creeper.primed",
    ]);
    expect(map.get("mob/cat/baby_cat/ambient1")).toEqual([
      "entity.baby_cat.ambient", "entity.baby_cat.purreow",
    ]);
    expect(map.has("entity.creeper.primed")).toBe(false);
  });

  it("sorts and deduplicates events shared by one asset", () => {
    const map = buildSoundEventMap(officialSounds);
    expect(map.get("dig/stone1")).toEqual(["block.anvil.break", "block.stone.break"]);
  });

  it("resolves transitive references and terminates cycles", () => {
    const map = buildSoundEventMap({
      first: { sounds: [{ name: "second", type: "event" }] },
      second: { sounds: [{ name: "third", type: "event" }] },
      third: { sounds: ["example/file", { name: "first", type: "event" }] },
    });
    expect(map.get("example/file")).toEqual(["first", "second", "third"]);
  });

  it("rejects event definitions without a sounds array with a useful error", () => {
    expect(() => buildSoundEventMap({ malformed: {} })).toThrow(
      "Invalid sound event definition: malformed must contain a sounds array",
    );
  });

  it("rejects sound entries without an asset or event name with a useful error", () => {
    expect(() => buildSoundEventMap({ malformed: { sounds: [null] } })).toThrow(
      "Invalid sound entry in event malformed",
    );
  });

  it("does not invent a mapping for unknown references or empty events", () => {
    const map = buildSoundEventMap({
      missing: { sounds: [{ name: "not.present", type: "event" }] },
      empty: { sounds: [] },
    });
    expect(map.size).toBe(0);
  });
});
