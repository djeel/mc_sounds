/** Shape of a single entry in the committed `public/sounds.json`. */
export interface RawSound {
  /** Asset path without the `minecraft/sounds/` prefix or `.ogg` suffix. */
  name: string;
  /** SHA-1 hash used to resolve the playable URL. */
  hash: string;
  /** Mojang Java sound event identifiers associated with this asset, when mapped. */
  events?: string[];
}

/** Top-level shape of the generated manifest. */
export interface RawManifest {
  version: string;
  generatedAt: string;
  count: number;
  sounds: RawSound[];
}

/** A sound enriched with derived, display-ready fields. */
export interface Sound {
  /** Stable unique id (path with `/` replaced by `_`). */
  id: string;
  /** Original asset name, e.g. `ambient/cave/cave1`. */
  name: string;
  /** Human label, e.g. `Cave1`. */
  label: string;
  /** Top-level folder, e.g. `ambient`. */
  category: string;
  hash: string;
  /** Fully-resolved playable URL. */
  url: string;
  /** Actual Java sound event identifiers from the version-matched sound definitions. */
  events?: string[];
}

/** A loaded, ready-to-render sound library. */
export interface SoundLibrary {
  version: string;
  sounds: Sound[];
  categories: string[];
}
