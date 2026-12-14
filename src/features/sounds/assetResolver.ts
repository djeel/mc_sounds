import { ASSET_BASE_URL } from "@/app/config";
import type { RawSound, Sound } from "./types";

/** Build the playable URL for a content-addressed asset hash. */
export function assetUrl(hash: string): string {
  return `${ASSET_BASE_URL}/${hash.slice(0, 2)}/${hash}`;
}

/** Stable id from an asset name. */
export function toId(name: string): string {
  return name.replace(/\//g, "_");
}

/** Top-level category from an asset name (folder before the first slash). */
export function toCategory(name: string): string {
  const slash = name.indexOf("/");
  return slash === -1 ? name : name.slice(0, slash);
}

/** Human-readable label from the final path segment. */
export function toLabel(name: string): string {
  const base = name.slice(name.lastIndexOf("/") + 1);
  return base
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Enrich a raw manifest entry into a display-ready Sound. */
export function buildSound(raw: RawSound): Sound {
  return {
    id: toId(raw.name),
    name: raw.name,
    label: toLabel(raw.name),
    category: toCategory(raw.name),
    hash: raw.hash,
    url: assetUrl(raw.hash),
    ...(raw.events ? { events: [...raw.events] } : {}),
  };
}
