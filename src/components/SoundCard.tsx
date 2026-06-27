import { memo } from "react";
import { Download, Heart, ListPlus, Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Sound } from "@/features/sounds/types";

interface SoundCardProps {
  sound: Sound;
  isCurrent: boolean;
  isPlaying: boolean;
  isFavorite: boolean;
  onPlay: (sound: Sound) => void;
  onToggleFavorite: (id: string) => void;
  onAddToQueue: (sound: Sound) => void;
}

function SoundCardBase({
  sound,
  isCurrent,
  isPlaying,
  isFavorite,
  onPlay,
  onToggleFavorite,
  onAddToQueue,
}: SoundCardProps) {
  const showPause = isCurrent && isPlaying;

  return (
    <article
      className={cn("sound-card animate-fade-in", isCurrent && "border-primary")}
    >
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold" title={sound.label}>
          {sound.label}
        </h3>
        <p className="text-xs capitalize text-muted-foreground">
          {sound.category}
        </p>
        <p className="mt-1 break-all text-[10px] leading-tight text-muted-foreground">
          {sound.name}
        </p>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPlay(sound)}
            className={cn("btn-icon", showPause && "btn-active")}
            aria-label={showPause ? "Pause" : `Play ${sound.label}`}
          >
            {showPause ? (
              <Pause className="h-4 w-4" aria-hidden />
            ) : (
              <Play className="h-4 w-4" aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={() => onAddToQueue(sound)}
            className="btn-icon"
            aria-label={`Add ${sound.label} to queue`}
            title="Add to queue"
          >
            <ListPlus className="h-4 w-4" aria-hidden />
          </button>

          <a
            href={sound.url}
            download={`${sound.label}.ogg`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-icon"
            aria-label={`Download ${sound.label}`}
            title="Download"
          >
            <Download className="h-4 w-4" aria-hidden />
          </a>
        </div>

        <button
          type="button"
          onClick={() => onToggleFavorite(sound.id)}
          className={cn("btn-icon", isFavorite && "btn-active")}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={isFavorite}
        >
          <Heart
            className="h-4 w-4"
            fill={isFavorite ? "currentColor" : "none"}
            aria-hidden
          />
        </button>
      </div>
    </article>
  );
}

export const SoundCard = memo(SoundCardBase);
