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
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const VERSION_MANIFEST =
  "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const SOUND_PREFIX = "minecraft/sounds/";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = join(__dirname, "..", "public", "sounds.json");

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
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

  const sounds = Object.entries(assetIndex.objects)
    .filter(([path]) => path.startsWith(SOUND_PREFIX) && path.endsWith(".ogg"))
    .map(([path, { hash }]) => ({
      name: path.slice(SOUND_PREFIX.length, -".ogg".length),
      hash,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (sounds.length === 0) {
    throw new Error("No sounds found in asset index — aborting.");
  }

  const output = {
    version: versionId,
    generatedAt: new Date().toISOString(),
    count: sounds.length,
    sounds,
  };

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify(output) + "\n");

  console.log(`Wrote ${sounds.length} sounds to ${OUTPUT}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
