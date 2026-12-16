import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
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

/**
 * Queue, position and playback flags change together, so they live in one
 * reducer: every transition is a pure function of the previous state, and
 * batched actions compose instead of reading stale rendered values. Keeping
 * transitions pure matters because React may invoke an updater more than
 * once (e.g. eager + render-phase, or StrictMode in development); a reducer
 * must never call another state's setter from inside itself.
 */
interface QueueState {
  queue: Sound[];
  index: number;
  isPlaying: boolean;
  isLooping: boolean;
}

type QueueAction =
  | { type: "play"; sound: Sound }
  | { type: "playAll"; sounds: Sound[] }
  | { type: "add"; sound: Sound }
  | { type: "remove"; id: string }
  | { type: "clear" }
  | { type: "togglePlay" }
  | { type: "next" }
  | { type: "previous" }
  | { type: "select"; index: number }
  | { type: "setPlaying"; isPlaying: boolean }
  | { type: "toggleLoop" };

function advance(state: QueueState): QueueState {
  if (state.index < state.queue.length - 1) return { ...state, index: state.index + 1 };
  if (state.isLooping && state.queue.length > 0) return { ...state, index: 0 };
  return { ...state, isPlaying: false };
}

function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case "play":
      return { ...state, queue: [action.sound], index: 0, isPlaying: true };
    case "playAll":
      return action.sounds.length === 0
        ? state
        : { ...state, queue: action.sounds, index: 0, isPlaying: true };
    case "add":
      return state.queue.some((s) => s.id === action.sound.id)
        ? state
        : { ...state, queue: [...state.queue, action.sound] };
    case "remove": {
      const removedIndex = state.queue.findIndex((s) => s.id === action.id);
      if (removedIndex === -1) return state;
      const queue = state.queue.filter((s) => s.id !== action.id);
      return {
        ...state,
        queue,
        index:
          removedIndex < state.index
            ? state.index - 1
            : Math.min(state.index, queue.length - 1),
        isPlaying: queue.length === 0 ? false : state.isPlaying,
      };
    }
    case "clear":
      return { ...state, queue: [], index: 0, isPlaying: false };
    case "togglePlay":
      // Preserve the old guard: nothing to play without a current track.
      return state.queue[state.index]
        ? { ...state, isPlaying: !state.isPlaying }
        : state;
    case "next":
      return advance(state);
    case "previous":
      if (state.index > 0) return { ...state, index: state.index - 1 };
      if (state.isLooping && state.queue.length > 0) {
        return { ...state, index: state.queue.length - 1 };
      }
      return state;
    case "select":
      return { ...state, index: action.index, isPlaying: true };
    case "setPlaying":
      return { ...state, isPlaying: action.isPlaying };
    case "toggleLoop":
      return { ...state, isLooping: !state.isLooping };
  }
}

const initialQueueState: QueueState = {
  queue: [],
  index: 0,
  isPlaying: false,
  isLooping: false,
};

/** Headless audio player driving a single HTMLAudioElement. */
export function useAudioPlayer(): AudioPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousTrackRef = useRef<Sound | null>(null);
  if (audioRef.current === null && typeof Audio !== "undefined") {
    audioRef.current = new Audio();
  }

  const [{ queue, index, isPlaying, isLooping }, dispatch] = useReducer(
    queueReducer,
    initialQueueState,
  );
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const current = queue[index] ?? null;

  // Bind audio element events once.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setProgress(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onError = () => {
      dispatch({ type: "setPlaying", isPlaying: false });
      setError("Unable to play this sound. Please try another track.");
    };
    const onEnded = () => {
      dispatch({ type: "next" });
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
        dispatch({ type: "setPlaying", isPlaying: false });
        setError("Unable to play this sound. Please try another track.");
      });
    } else {
      audio.pause();
    }
    return () => { active = false; };
  }, [current, isPlaying]);

  const play = useCallback((sound: Sound) => {
    dispatch({ type: "play", sound });
  }, []);

  const playAll = useCallback((sounds: Sound[]) => {
    if (sounds.length === 0) return;
    dispatch({ type: "playAll", sounds });
  }, []);

  const addToQueue = useCallback((sound: Sound) => {
    dispatch({ type: "add", sound });
  }, []);

  const removeFromQueue = useCallback((id: string) => {
    dispatch({ type: "remove", id });
  }, []);

  const clearQueue = useCallback(() => {
    dispatch({ type: "clear" });
  }, []);

  const togglePlay = useCallback(() => {
    dispatch({ type: "togglePlay" });
  }, []);

  const next = useCallback(() => {
    dispatch({ type: "next" });
  }, []);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    // Restart the track if we're past its start, otherwise step back.
    if (audio && audio.currentTime > 2) {
      audio.currentTime = 0;
      return;
    }
    dispatch({ type: "previous" });
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setProgress(0);
    dispatch({ type: "setPlaying", isPlaying: false });
  }, []);

  const toggleLoop = useCallback(() => dispatch({ type: "toggleLoop" }), []);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = seconds;
      setProgress(seconds);
    }
  }, []);

  const selectIndex = useCallback((target: number) => {
    dispatch({ type: "select", index: target });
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
