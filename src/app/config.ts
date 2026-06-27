/**
 * Minecraft assets are content-addressed and served (without CORS headers, but
 * playable through an <audio> element) from this host. The manifest committed to
 * the repo maps each sound name to its SHA-1 hash; see scripts/update-sounds.mjs.
 */
export const ASSET_BASE_URL = "https://resources.download.minecraft.net";

/** Generated sound manifest, resolved against the deploy base path. */
export const MANIFEST_URL = `${import.meta.env.BASE_URL}sounds.json`;
