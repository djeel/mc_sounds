import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Header } from "@/components/Header";
import { SearchBar } from "@/components/SearchBar";
import { CategoryTabs } from "@/components/CategoryTabs";
import { SoundGrid } from "@/components/SoundGrid";
import { PlayerBar } from "@/features/player/PlayerBar";
import { useAudioPlayer } from "@/features/player/useAudioPlayer";
import { useSoundLibrary } from "@/features/sounds/useSoundLibrary";
import { FAVORITES_TAB, visibleSounds } from "@/features/sounds/filter";
import { favoritesStore, useFavorites } from "@/features/favorites/favoritesStore";

export default function Home() {
  const state = useSoundLibrary();
  const player = useAudioPlayer();
  const favorites = useFavorites();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [category, setCategory] = useState(FAVORITES_TAB);
  const initialized = useRef(false);

  const library = state.status === "ready" ? state.library : null;

  // Once loaded: drop stale favorites and pick a sensible default tab.
  useEffect(() => {
    if (!library || initialized.current) return;
    initialized.current = true;
    favoritesStore.prune(new Set(library.sounds.map((s) => s.id)));
    if (favoritesStore.getSnapshot().size === 0 && library.categories.length > 0) {
      setCategory(library.categories[0]);
    }
  }, [library]);

  const visible = useMemo(() => {
    if (!library) return [];
    return visibleSounds(library.sounds, {
      search: deferredSearch,
      category,
      favorites,
    });
  }, [library, deferredSearch, category, favorites]);

  // Play/pause toggle when clicking the active sound, otherwise start it.
  const handlePlay = useMemo(
    () =>
      (sound: (typeof visible)[number]) => {
        if (player.current?.id === sound.id) player.togglePlay();
        else player.play(sound);
      },
    [player],
  );

  if (state.status === "loading") {
    return <CenteredMessage>Loading sound library…</CenteredMessage>;
  }

  if (state.status === "error") {
    return (
      <CenteredMessage>
        <p className="mb-3 font-semibold">Could not load sounds</p>
        <p className="mb-4 text-sm text-muted-foreground">{state.error}</p>
        <button type="button" className="btn" onClick={() => location.reload()}>
          Try again
        </button>
      </CenteredMessage>
    );
  }

  const { sounds, categories, version } = state.library;

  return (
    <div className="flex h-screen flex-col">
      <header className="border-b border-border bg-card">
        <div className="container flex flex-col gap-4 py-4">
          <Header
            soundCount={sounds.length}
            favoritesCount={favorites.size}
            version={version}
          />
          <SearchBar value={search} onChange={setSearch} />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn shrink-0"
              onClick={() => player.playAll(visible)}
              disabled={visible.length === 0}
            >
              <Play className="h-4 w-4" aria-hidden />
              Play all ({visible.length})
            </button>
            <CategoryTabs
              categories={categories}
              active={category}
              favoritesCount={favorites.size}
              onSelect={setCategory}
            />
          </div>
        </div>
      </header>

      <main className="container flex min-h-0 flex-1 flex-col py-4">
        {visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            {deferredSearch
              ? "No sounds match your search."
              : category === FAVORITES_TAB
                ? "No favorites yet — tap the heart on any sound."
                : "No sounds in this category."}
          </p>
        ) : (
          <div className="min-h-0 flex-1">
            <SoundGrid
              sounds={visible}
              currentId={player.current?.id ?? null}
              isPlaying={player.isPlaying}
              favorites={favorites}
              onPlay={handlePlay}
              onToggleFavorite={favoritesStore.toggle}
              onAddToQueue={player.addToQueue}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-border">
        <div className="container py-2 text-[10px] text-muted-foreground">
          Made by{" "}
          <a
            href="https://github.com/djeel"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 transition-colors hover:text-primary"
          >
            djeel
          </a>
        </div>
      </footer>

      <PlayerBar
        player={player}
        favorites={favorites}
        onToggleFavorite={favoritesStore.toggle}
      />
    </div>
  );
}

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen items-center justify-center bg-background px-6 text-center">
      <div>{children}</div>
    </div>
  );
}
