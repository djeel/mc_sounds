import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Square,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import type { AudioPlayer } from "./useAudioPlayer";

interface PlayerBarProps {
  player: AudioPlayer;
  favorites: ReadonlySet<string>;
  onToggleFavorite: (id: string) => void;
}

export function PlayerBar({ player, favorites, onToggleFavorite }: PlayerBarProps) {
  const [minimized, setMinimized] = useState(
    () => typeof window !== "undefined" && window.matchMedia?.("(max-width: 639px)").matches === true,
  );
  const { current, queue, index, isPlaying, isLooping, progress, duration, error } = player;

  if (!current) return null;

  return (
    <section
      aria-label="Audio player"
      className="panel fixed inset-x-0 bottom-0 z-30 flex w-full flex-col pb-[env(safe-area-inset-bottom)] sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[min(360px,calc(100vw-2rem))]"
    >
      {/* Title bar */}
      <header className="flex items-center justify-between border-b border-border">
        <p className="min-w-0 flex-1 truncate px-3 py-2 text-xs font-medium" title={current.label}>
          {current.label}
        </p>
        {minimized && (
          <button type="button" onClick={player.togglePlay} className="btn-icon h-11 w-11 border-0 border-l border-border" aria-label={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          </button>
        )}
        <button
          type="button"
          onClick={() => setMinimized((m) => !m)}
          className="btn-icon h-11 w-11 border-0 border-l border-border"
          aria-label={minimized ? "Expand player" : "Minimize player"}
          aria-expanded={!minimized}
        >
          {minimized ? (
            <ChevronUp className="h-4 w-4" aria-hidden />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden />
          )}
        </button>
      </header>

      {error && (
        <p role="alert" className="border-b border-destructive/50 px-3 py-2 text-xs text-foreground">
          {error}
        </p>
      )}

      {!minimized && (
        <div className="flex flex-col gap-3 p-3">
          {queue.length > 1 && (
            <ul className="max-h-40 overflow-y-auto border border-border">
              {queue.map((item, itemIndex) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1 text-xs",
                    itemIndex === index
                      ? "bg-primary/20 font-semibold"
                      : "hover:bg-muted",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => player.selectIndex(itemIndex)}
                    className="min-w-0 flex-1 truncate text-left"
                    title={item.name}
                  >
                    {item.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => player.removeFromQueue(item.id)}
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label={`Remove ${item.label} from queue`}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Transport */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={player.previous}
              className="btn-icon"
              aria-label="Previous"
            >
              <SkipBack className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={player.togglePlay}
              className={cn("btn-icon", isPlaying && "btn-active")}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden />
              ) : (
                <Play className="h-4 w-4" aria-hidden />
              )}
            </button>
            <button
              type="button"
              onClick={player.next}
              className="btn-icon"
              aria-label="Next"
            >
              <SkipForward className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={player.stop}
              className="btn-icon"
              aria-label="Stop"
            >
              <Square className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={player.toggleLoop}
              className={cn("btn-icon", isLooping && "btn-active")}
              aria-label="Toggle loop"
              aria-pressed={isLooping}
            >
              <Repeat className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(current.id)}
              className={cn("btn-icon ml-auto", favorites.has(current.id) && "btn-active")}
              aria-label={
                favorites.has(current.id)
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              aria-pressed={favorites.has(current.id)}
            >
              <Heart
                className="h-4 w-4"
                fill={favorites.has(current.id) ? "currentColor" : "none"}
                aria-hidden
              />
            </button>
          </div>

          {/* Progress */}
          <div className="flex flex-col gap-1">
            <input
              type="range"
              className="range"
              min={0}
              max={duration || 1}
              step={0.01}
              value={Math.min(progress, duration || 0)}
              onChange={(event) => player.seek(Number(event.target.value))}
              aria-label="Seek"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{formatTime(progress)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
