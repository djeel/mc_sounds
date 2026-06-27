import { MANIFEST_URL } from "@/app/config";
import { buildSound } from "./assetResolver";
import type { RawManifest, SoundLibrary } from "./types";

function isRawManifest(value: unknown): value is RawManifest {
  return (
    typeof value === "object" &&
    value !== null &&
    Array.isArray((value as RawManifest).sounds)
  );
}

/** Fetch and parse the committed sound manifest into a usable library. */
export async function loadSoundLibrary(
  signal?: AbortSignal,
): Promise<SoundLibrary> {
  const res = await fetch(MANIFEST_URL, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load sound manifest (HTTP ${res.status})`);
  }

  const raw: unknown = await res.json();
  if (!isRawManifest(raw)) {
    throw new Error("Sound manifest is malformed");
  }

  const sounds = raw.sounds.map(buildSound);
  const categories = [...new Set(sounds.map((s) => s.category))].sort();

  return { version: raw.version, sounds, categories };
}
