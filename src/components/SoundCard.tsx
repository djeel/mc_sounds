import { memo, useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Heart, ListPlus, Pause, Play } from "lucide-react";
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

function SoundCardBase({ sound, isCurrent, isPlaying, isFavorite, onPlay, onToggleFavorite, onAddToQueue }: SoundCardProps) {
  const showPause = isCurrent && isPlaying;
  const [copyStatus, setCopyStatus] = useState<"copied" | "error" | null>(null);

  useEffect(() => {
    if (!copyStatus) return;
    const timeout = window.setTimeout(() => setCopyStatus(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  const copyAssetPath = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(sound.name);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <article className={cn("sound-card animate-fade-in", isCurrent && "border-primary")}>
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{sound.category}</p>
        <h3 className="truncate text-sm font-semibold" title={sound.label}>{sound.label}</h3>
        <p className="mt-1 truncate text-[10px] leading-tight text-muted-foreground" title={sound.name}>{sound.name}</p>
        <p role={copyStatus ? "status" : undefined} className="mt-2 h-3 text-[10px] leading-3 text-muted-foreground">
          {copyStatus === "copied" ? "Asset path copied" : copyStatus === "error" ? "Copy failed. Check clipboard access." : ""}
        </p>
      </div>
      <div className="mt-2 flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onPlay(sound)} className={cn("btn-icon", showPause && "btn-active")} aria-label={showPause ? "Pause" : `Play ${sound.label}`} title={showPause ? "Pause" : "Preview sound"}>
            {showPause ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
          </button>
          <button type="button" onClick={() => onAddToQueue(sound)} className="btn-icon" aria-label={`Add ${sound.label} to queue`} title="Add to queue">
            <ListPlus className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={() => void copyAssetPath()} className="btn-icon" aria-label={`Copy asset path for ${sound.label}`} title="Copy asset path (not a /playsound ID)">
            {copyStatus === "copied" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          </button>
          <a href={sound.url} target="_blank" rel="noopener noreferrer" className="btn-icon" aria-label={`Open audio file for ${sound.label} in a new tab`} title="Open audio file">
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </div>
        <button type="button" onClick={() => onToggleFavorite(sound.id)} className={cn("btn-icon", isFavorite && "btn-active")} aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={isFavorite} title={isFavorite ? "Remove from favorites" : "Add to favorites"}>
          <Heart className="h-4 w-4" fill={isFavorite ? "currentColor" : "none"} aria-hidden />
        </button>
      </div>
    </article>
  );
}

export const SoundCard = memo(SoundCardBase);
