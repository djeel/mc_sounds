import { useSyncExternalStore } from "react";

const STORAGE_KEY = "mc-sounds:favorites";

function read(): Set<string> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return new Set();
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

let favorites = read();
const listeners = new Set<() => void>();

function emit(): void {
  // New reference each change so useSyncExternalStore detects the update.
  favorites = new Set(favorites);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
  } catch {
    // Ignore quota/privacy-mode failures — favorites stay in memory.
  }
  listeners.forEach((listener) => listener());
}

export const favoritesStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): Set<string> {
    return favorites;
  },
  has(id: string): boolean {
    return favorites.has(id);
  },
  toggle(id: string): void {
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    emit();
  },
  /** Drop favorite ids that are no longer present in the library. */
  prune(validIds: ReadonlySet<string>): void {
    let changed = false;
    for (const id of favorites) {
      if (!validIds.has(id)) {
        favorites.delete(id);
        changed = true;
      }
    }
    if (changed) emit();
  },
};

/** Reactive view of the current favorite ids. */
export function useFavorites(): Set<string> {
  return useSyncExternalStore(
    favoritesStore.subscribe,
    favoritesStore.getSnapshot,
  );
}
