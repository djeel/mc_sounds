import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Sound } from "@/features/sounds/types";

export interface AudioPlayer {
  queue: Sound[];
  index: number;
  current: Sound | null;
  isPlaying: boolean;
  error: string | null;
  isLooping: boolean;
  progress: number;
  duration: number;
  /** Replace the queue with a single sound and play it. */
  play: (sound: Sound) => void;
  /** Replace the queue with many sounds and play from the start. */
  playAll: (sounds: Sound[]) => void;
  /** Append a sound to the queue (ignored if already queued). */
  addToQueue: (sound: Sound) => void;
  removeFromQueue: (id: string) => void;
  clearQueue: () => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  stop: () => void;
  toggleLoop: () => void;
  seek: (seconds: number) => void;
  selectIndex: (index: number) => void;
}

/** Headless audio player driving a single HTMLAudioElement. */
export function useAudioPlayer(): AudioPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousTrackRef = useRef<Sound | null>(null);
  if (audioRef.current === null && typeof Audio !== "undefined") {
    audioRef.current = new Audio();
  }

  const [queue, setQueue] = useState<Sound[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const current = queue[index] ?? null;

  // Keep mutable copies for event handlers that must not re-bind on each change.
  const stateRef = useRef({ queueLength: 0, index: 0, isLooping: false });
  stateRef.current = { queueLength: queue.length, index, isLooping };

  // Bind audio element events once.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onError = () => {
      setIsPlaying(false);
      setError("Unable to play this sound. Please try another track.");
    };
    const onEnded = () => {
      const { queueLength, index: i, isLooping: loop } = stateRef.current;
      if (i < queueLength - 1) setIndex(i + 1);
      else if (loop && queueLength > 0) setIndex(0);
      else setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  // Drive playback from the current track + play state.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    let active = true;

    if (previousTrackRef.current !== current) {
      previousTrackRef.current = current;
      setProgress(0);
      setDuration(0);
      setError(null);
      audio.currentTime = 0;
    }

    if (!current) {
      audio.pause();
      return () => { active = false; };
    }

    if (audio.src !== current.url) {
      audio.src = current.url;
    }

    if (isPlaying) {
      void audio.play().catch(() => {
        if (!active) return;
        setIsPlaying(false);
        setError("Unable to play this sound. Please try another track.");
      });
    } else {
      audio.pause();
    }
    return () => { active = false; };
  }, [current, isPlaying]);

  const play = useCallback((sound: Sound) => {
    setQueue([sound]);
    setIndex(0);
    setIsPlaying(true);
  }, []);

  const playAll = useCallback((sounds: Sound[]) => {
    if (sounds.length === 0) return;
    setQueue(sounds);
    setIndex(0);
    setIsPlaying(true);
  }, []);

  const addToQueue = useCallback((sound: Sound) => {
    setQueue((prev) =>
      prev.some((s) => s.id === sound.id) ? prev : [...prev, sound],
    );
  }, []);

  const removeFromQueue = useCallback((id: string) => {
    setQueue((prev) => {
      const removedIndex = prev.findIndex((s) => s.id === id);
      if (removedIndex === -1) return prev;
      const next = prev.filter((s) => s.id !== id);
      setIndex((i) => (removedIndex < i ? i - 1 : Math.min(i, next.length - 1)));
      if (next.length === 0) setIsPlaying(false);
      return next;
    });
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]);
    setIndex(0);
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (!current) return;
    setIsPlaying((p) => !p);
  }, [current]);

  const next = useCallback(() => {
    if (index < queue.length - 1) setIndex(index + 1);
    else if (isLooping && queue.length > 0) setIndex(0);
    else setIsPlaying(false);
  }, [index, queue.length, isLooping]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    // Restart the track if we're past its start, otherwise step back.
    if (audio && audio.currentTime > 2) {
      audio.currentTime = 0;
      return;
    }
    setIndex((i) => {
      if (i > 0) return i - 1;
      if (isLooping && queue.length > 0) return queue.length - 1;
      return i;
    });
  }, [queue.length, isLooping]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setProgress(0);
    setIsPlaying(false);
  }, []);

  const toggleLoop = useCallback(() => setIsLooping((l) => !l), []);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = seconds;
      setProgress(seconds);
    }
  }, []);

  const selectIndex = useCallback((target: number) => {
    setIndex(target);
    setIsPlaying(true);
  }, []);

  return useMemo(
    () => ({
      queue,
      index,
      current,
      isPlaying,
      error,
      isLooping,
      progress,
      duration,
      play,
      playAll,
      addToQueue,
      removeFromQueue,
      clearQueue,
      togglePlay,
      next,
      previous,
      stop,
      toggleLoop,
      seek,
      selectIndex,
    }),
    [
      queue,
      index,
      current,
      isPlaying,
      error,
      isLooping,
      progress,
      duration,
      play,
      playAll,
      addToQueue,
      removeFromQueue,
      clearQueue,
      togglePlay,
      next,
      previous,
      stop,
      toggleLoop,
      seek,
      selectIndex,
    ],
  );
}
