import { memo, useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, Heart, ListPlus, Pause, Play, Terminal, X } from "lucide-react";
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

const EMPTY_EVENTS: string[] = [];

function SoundCardBase({ sound, isCurrent, isPlaying, isFavorite, onPlay, onToggleFavorite, onAddToQueue }: SoundCardProps) {
  const showPause = isCurrent && isPlaying;
  const events = sound.events ?? EMPTY_EVENTS;
  const [copyStatus, setCopyStatus] = useState<"copied" | "error" | null>(null);
  const [commandCopyStatus, setCommandCopyStatus] = useState<"copied" | "error" | null>(null);
  const [selectedEvent, setSelectedEvent] = useState(events.length === 1 && events[0] ? events[0] : "");
  const [commandDialogOpen, setCommandDialogOpen] = useState(false);
  const commandDialogRef = useRef<HTMLDialogElement>(null);
  const command = selectedEvent ? `/playsound minecraft:${selectedEvent} master @s` : "";

  useEffect(() => {
    if (!copyStatus) return;
    const timeout = window.setTimeout(() => setCopyStatus(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [copyStatus]);

  useEffect(() => {
    setSelectedEvent(events.length === 1 && events[0] ? events[0] : "");
    setCommandCopyStatus(null);
  }, [sound.id, events]);

  useEffect(() => {
    const dialog = commandDialogRef.current;
    if (!dialog) return;
    if (commandDialogOpen && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!commandDialogOpen && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [commandDialogOpen]);

  useEffect(() => {
    if (!commandCopyStatus) return;
    const timeout = window.setTimeout(() => setCommandCopyStatus(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [commandCopyStatus]);

  const copyAssetPath = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(sound.name);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  const copyPlayCommand = async () => {
    if (!command) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(command);
      setCommandCopyStatus("copied");
    } catch {
      setCommandCopyStatus("error");
    }
  };

  return (
    <article className={cn("sound-card animate-fade-in", isCurrent && "border-primary")}>
      <div className="min-w-0">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{sound.category}</p>
        <h3 className="truncate text-sm font-semibold" title={sound.label}>{sound.label}</h3>
        <p className="mt-1 truncate text-[10px] leading-tight text-muted-foreground" title={sound.name} translate="no">{sound.name}</p>
        <p role={copyStatus ? "status" : undefined} className="mt-2 h-3 text-[10px] leading-3 text-muted-foreground">
          {copyStatus === "copied" ? "Asset path copied" : copyStatus === "error" ? "Copy failed. Check clipboard access." : events.length === 0 ? "No mapped Java event" : ""}
        </p>
      </div>
      <div className="mt-auto">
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
        {events.length > 0 && (
          <button
            type="button"
            onClick={() => { setCommandCopyStatus(null); setCommandDialogOpen(true); }}
            className="mt-1 inline-flex min-h-6 items-center gap-1 text-[10px] font-semibold text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            aria-label={`Create /playsound command for ${sound.label}`}
          >
            <Terminal className="h-3 w-3" aria-hidden />
            Copy /playsound
          </button>
        )}
      </div>

      {events.length > 0 && (
        <dialog
          ref={commandDialogRef}
          aria-labelledby={`playsound-title-${sound.id}`}
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto overscroll-contain border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/70"
          onClose={() => setCommandDialogOpen(false)}
        >
          <div className="space-y-4 p-5 sm:p-6">
            <header className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] accent-text">Minecraft Java / command</p>
                <h2 id={`playsound-title-${sound.id}`} className="mt-1 text-lg font-bold">Use {sound.label} in game</h2>
              </div>
              <button type="button" onClick={() => setCommandDialogOpen(false)} className="btn-icon shrink-0" aria-label="Close command dialog">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </header>

            <p className="text-xs leading-5 text-muted-foreground">
              Choose a mapped Java sound event. Event IDs are distinct from the asset path and come from Mojang&apos;s sound definitions for this library version.
            </p>

            {events.length > 1 ? (
              <label className="block space-y-1.5 text-xs font-semibold">
                Sound event
                <select
                  value={selectedEvent}
                  onChange={(event) => { setSelectedEvent(event.target.value); setCommandCopyStatus(null); }}
                  className="w-full min-w-0 border border-border bg-background px-3 py-2.5 font-mono text-sm font-normal text-foreground"
                >
                  <option value="">Choose an event…</option>
                  {events.map((event) => <option key={event} value={event} translate="no">{event}</option>)}
                </select>
              </label>
            ) : (
              <p className="space-y-1.5 text-xs font-semibold">
                <span className="block">Sound event</span>
                <code translate="no" className="block break-all border border-border bg-background px-3 py-2.5 font-normal">{events[0]}</code>
              </p>
            )}

            <div className="min-w-0">
              <p className="mb-1.5 text-xs font-semibold">Command</p>
              <code translate="no" className="block break-all border border-border bg-background px-3 py-2.5 text-xs leading-5">{command || "Select an event to preview the command."}</code>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role={commandCopyStatus ? "status" : undefined} className="min-h-4 text-xs text-muted-foreground">
                {commandCopyStatus === "copied" ? "Command copied" : commandCopyStatus === "error" ? "Copy failed. Check clipboard access." : ""}
              </p>
              <button type="button" onClick={() => void copyPlayCommand()} className="btn" disabled={!command}>
                {commandCopyStatus === "copied" ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                Copy command
              </button>
            </div>
          </div>
        </dialog>
      )}
    </article>
  );
}

export const SoundCard = memo(SoundCardBase);
