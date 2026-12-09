import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Headphones, Heart, Play, SearchX } from "lucide-react";
import { Header } from "@/components/Header";
import { SearchBar } from "@/components/SearchBar";
import { CategoryTabs } from "@/components/CategoryTabs";
import { SoundGrid } from "@/components/SoundGrid";
import { PlayerBar } from "@/features/player/PlayerBar";
import { useAudioPlayer } from "@/features/player/useAudioPlayer";
import { useSoundLibrary } from "@/features/sounds/useSoundLibrary";
import { ALL_TAB, FAVORITES_TAB, visibleSounds } from "@/features/sounds/filter";
import { favoritesStore, useFavorites } from "@/features/favorites/favoritesStore";

export default function Home() {
  const state = useSoundLibrary();
  const player = useAudioPlayer();
  const favorites = useFavorites();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [category, setCategory] = useState(ALL_TAB);

  const library = state.status === "ready" ? state.library : null;

  useEffect(() => {
    if (library) favoritesStore.prune(new Set(library.sounds.map((sound) => sound.id)));
  }, [library]);

  const visible = useMemo(() => {
    if (!library) return [];
    return visibleSounds(library.sounds, {
      search: deferredSearch,
      category,
      favorites,
    });
  }, [library, deferredSearch, category, favorites]);

  const handlePlay = (sound: (typeof visible)[number]) => {
    if (player.current?.id === sound.id) player.togglePlay();
    else player.play(sound);
  };

  if (state.status === "loading") {
    return <CenteredMessage>Loading sound library…</CenteredMessage>;
  }
  if (state.status === "error") {
    return (
      <CenteredMessage>
        <p className="mb-3 text-lg font-semibold">Could not load the library</p>
        <p className="mb-5 text-sm text-muted-foreground">{state.error}</p>
        <button type="button" className="btn" onClick={() => location.reload()}>
          Try again
        </button>
      </CenteredMessage>
    );
  }

  const { sounds, categories, version } = state.library;
  const activeLabel = category === ALL_TAB ? "all sounds" : category === FAVORITES_TAB ? "favorites" : category;

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#sound-library" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-card focus:p-3">
        Skip to sound library
      </a>
      <header className="border-b border-border bg-card">
        <div className="container py-4 sm:py-5">
          <Header version={version} />
        </div>
      </header>

      <main className="container flex w-full flex-1 flex-col">
        <section className="grid gap-6 border-b border-border py-6 sm:py-11 lg:grid-cols-[minmax(0,1.35fr)_minmax(17rem,0.65fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Minecraft Java Edition / sound archive
            </p>
            <h1 className="max-w-[16ch] text-3xl font-bold leading-[1.08] tracking-[-0.06em] sm:text-5xl lg:text-6xl">
              Find the sound<span className="text-primary">.</span> Keep the flow<span className="text-primary">.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Search the audio assets, audition a take, and copy its path. Built for makers who need the right sound without digging through game files.
            </p>
          </div>
          <aside className="hidden flex-col justify-end border-l-2 border-primary pl-5 text-sm leading-6 lg:flex lg:pb-2">
            <Headphones className="mb-4 h-6 w-6 text-primary" aria-hidden />
            <p className="font-semibold">A field guide to Minecraft audio.</p>
            <p className="mt-2 text-muted-foreground">
              {sounds.length.toLocaleString()} assets from Java {version}. Audio streams directly from Mojang; your favorites stay in this browser.
            </p>
          </aside>
        </section>

        <section id="sound-library" aria-label="Sound library" className="flex min-w-0 flex-1 flex-col py-6 sm:py-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] accent-text">Explore / 01</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">The library</h2>
            </div>
            <p className="text-xs text-muted-foreground">Find by name, asset path, or category.</p>
          </div>
          <div className="mt-5 max-w-3xl">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <div className="mt-5 min-w-0 border-b border-border">
            <CategoryTabs
              categories={categories}
              active={category}
              favoritesCount={favorites.size}
              soundCount={sounds.length}
              onSelect={setCategory}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 py-4">
            <p aria-live="polite" className="text-xs text-muted-foreground">
              <strong className="text-foreground">{visible.length.toLocaleString()}</strong> {visible.length === 1 ? "result" : "results"} in {activeLabel}{deferredSearch && ` for “${deferredSearch}”`}
            </p>
            <button type="button" className="btn" onClick={() => player.playAll(visible)} disabled={visible.length === 0}>
              <Play className="h-4 w-4" aria-hidden /> Play results
            </button>
          </div>
          {visible.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center border border-dashed border-border px-6 text-center">
              {category === FAVORITES_TAB && !deferredSearch ? <Heart className="mb-4 h-9 w-9 text-muted-foreground" aria-hidden /> : <SearchX className="mb-4 h-9 w-9 text-muted-foreground" aria-hidden />}
              <p className="font-semibold">{category === FAVORITES_TAB && !deferredSearch ? "Your collection starts here" : "Nothing in this selection"}</p>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                {category === FAVORITES_TAB && !deferredSearch ? "Save sounds with the heart on any card. They will be here next time." : "Try another term or choose All sounds to search the entire archive."}
              </p>
              {(deferredSearch || category !== ALL_TAB) && (
                <button type="button" className="btn mt-5" onClick={() => { setSearch(""); setCategory(ALL_TAB); }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="h-[min(60vh,720px)] min-h-[360px] border-y border-border">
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
        </section>
      </main>

      <footer className="mt-6 border-t border-border bg-card">
        <div className="container flex flex-col gap-3 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Unofficial fan-made tool. Minecraft and its audio belong to Mojang Studios / Microsoft.</p>
          <a href="https://github.com/djeel/mc_sounds" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-foreground underline-offset-4 hover:underline">
            Open source on GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </footer>
      <PlayerBar player={player} favorites={favorites} onToggleFavorite={favoritesStore.toggle} />
    </div>
  );
}

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div>{children}</div>
    </div>
  );
}
