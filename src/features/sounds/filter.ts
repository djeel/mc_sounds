import type { Sound } from "./types";

/** Pseudo-category ids for browsing the whole library and saved sounds. */
export const ALL_TAB = "all";
export const FAVORITES_TAB = "favorites";

/** Rank sounds by relevance to a search term (exact > prefix > substring). */
export function searchSounds(sounds: Sound[], term: string): Sound[] {
  const query = term.trim().toLowerCase();
  if (!query) return sounds;

  const scored: { sound: Sound; score: number }[] = [];
  for (const sound of sounds) {
    const label = sound.label.toLowerCase();
    const name = sound.name.toLowerCase();
    const category = sound.category.toLowerCase();
    const events = (sound.events ?? []).map((event) => event.toLowerCase());

    let score = 0;
    if (label === query || category === query || events.includes(query)) score = 100;
    else if (
      label.startsWith(query) ||
      name.startsWith(query) ||
      events.some((event) => event.startsWith(query))
    ) score = 75;
    else if (
      label.includes(query) ||
      name.includes(query) ||
      category.includes(query) ||
      events.some((event) => event.includes(query))
    ) score = 50;

    if (score > 0) scored.push({ sound, score });
  }

  scored.sort(
    (a, b) => b.score - a.score || a.sound.name.localeCompare(b.sound.name),
  );
  return scored.map((entry) => entry.sound);
}

/** Filter sounds by the active category (or favorites). */
export function selectByCategory(
  sounds: Sound[],
  category: string,
  favorites: ReadonlySet<string>,
): Sound[] {
  if (category === ALL_TAB) return sounds;
  if (category === FAVORITES_TAB) {
    return sounds.filter((sound) => favorites.has(sound.id));
  }
  return sounds.filter((sound) => sound.category === category);
}

/** Resolve the visible sound list from the current UI state. */
export function visibleSounds(
  sounds: Sound[],
  options: { search: string; category: string; favorites: ReadonlySet<string> },
): Sound[] {
  const scoped = selectByCategory(sounds, options.category, options.favorites);
  return options.search.trim() ? searchSounds(scoped, options.search) : scoped;
}
