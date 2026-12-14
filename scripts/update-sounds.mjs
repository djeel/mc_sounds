#!/usr/bin/env node
/**
 * Generates `public/sounds.json` from Mojang's official asset index.
 *
 * Minecraft audio assets are content-addressed: the asset index maps every
 * `minecraft/sounds/**.ogg` path to a SHA-1 hash. The playable URL is then
 * `https://resources.download.minecraft.net/<hash[0:2]>/<hash>`.
 *
 * We resolve hashes here (Node, no CORS restrictions) and commit a small
 * manifest so the web app never has to talk to Mojang's metadata servers at
 * runtime — and so no copyrighted `.ogg` is ever redistributed in the repo.
 *
 * Usage:
 *   node scripts/update-sounds.mjs              # latest release
 *   node scripts/update-sounds.mjs 1.21.4       # a specific version id
 *   MC_VERSION=1.21.4 node scripts/update-sounds.mjs
 */

import { writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const VERSION_MANIFEST =
  "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const SOUND_PREFIX = "minecraft/sounds/";
const SOUND_DEFINITIONS = "minecraft/sounds.json";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = join(__dirname, "..", "public", "sounds.json");

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

/** Reverse Mojang's sound-event definitions, following type:event aliases. */
export function buildSoundEventMap(definitions) {
  const parents = new Map();
  const direct = new Map();
  for (const [event, definition] of Object.entries(definitions)) {
    if (!definition || !Array.isArray(definition.sounds)) {
      throw new Error(`Invalid sound event definition: ${event} must contain a sounds array`);
    }
    for (const sound of definition.sounds) {
      const name = typeof sound === "string"
        ? sound
        : sound && typeof sound === "object" && !Array.isArray(sound)
          ? sound.name
          : undefined;
      if (typeof name !== "string" || name.length === 0) {
        throw new Error(`Invalid sound entry in event ${event}`);
      }
      if (sound && typeof sound === "object" && sound.type === "event") {
        if (!parents.has(name)) parents.set(name, new Set());
        parents.get(name).add(event);
      } else {
        // The vanilla asset index is minecraft/sounds/<name>.ogg.
        const asset = name.startsWith("minecraft:") ? name.slice(10) : name;
        if (asset.includes(":")) continue; // Other namespaces are not in this index.
        if (!direct.has(asset)) direct.set(asset, new Set());
        direct.get(asset).add(event);
      }
    }
  }

  const result = new Map();
  for (const [asset, events] of direct) {
    const visited = new Set();
    const pending = [...events];
    while (pending.length) {
      const event = pending.pop();
      if (visited.has(event)) continue;
      visited.add(event);
      for (const parent of parents.get(event) || []) pending.push(parent);
    }
    result.set(asset, [...visited].sort());
  }
  return result;
}

async function fetchSoundDefinitions(hash) {
  const url = `https://resources.download.minecraft.net/${hash.slice(0, 2)}/${hash}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (createHash("sha1").update(bytes).digest("hex") !== hash) {
    throw new Error("Mojang sound definitions failed SHA-1 verification");
  }
  return JSON.parse(bytes.toString("utf8"));
}

async function main() {
  const requested = process.argv[2] || process.env.MC_VERSION;

  console.log("Fetching version manifest…");
  const manifest = await fetchJson(VERSION_MANIFEST);

  const versionId = requested || manifest.latest.release;
  const entry = manifest.versions.find((v) => v.id === versionId);
  if (!entry) {
    throw new Error(`Unknown Minecraft version: ${versionId}`);
  }
  console.log(`Using Minecraft ${versionId}`);

  const version = await fetchJson(entry.url);
  const assetIndex = await fetchJson(version.assetIndex.url);
  const definitionsAsset = assetIndex.objects[SOUND_DEFINITIONS];
  if (!definitionsAsset) {
    throw new Error(`No ${SOUND_DEFINITIONS} in Minecraft ${versionId} asset index`);
  }
  const eventMap = buildSoundEventMap(await fetchSoundDefinitions(definitionsAsset.hash));

  const sounds = Object.entries(assetIndex.objects)
    .filter(([path]) => path.startsWith(SOUND_PREFIX) && path.endsWith(".ogg"))
    .map(([path, { hash }]) => {
      const name = path.slice(SOUND_PREFIX.length, -".ogg".length);
      const events = eventMap.get(name);
      return { name, hash, ...(events ? { events } : {}) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  if (sounds.length === 0) {
    throw new Error("No sounds found in asset index — aborting.");
  }

  const output = {
    version: versionId,
    generatedAt: new Date().toISOString(),
    eventsSourceHash: definitionsAsset.hash,
    count: sounds.length,
    sounds,
  };

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify(output) + "\n");

  console.log(`Wrote ${sounds.length} sounds (${sounds.filter((sound) => sound.events).length} with events) to ${OUTPUT}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
