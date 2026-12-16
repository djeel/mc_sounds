import { StrictMode } from "react";
import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Sound } from "@/features/sounds/types";
import { useAudioPlayer } from "./useAudioPlayer";

const sounds: Sound[] = ["one", "two"].map((id) => ({
  id, name: id, label: id, category: "test", hash: id, url: `https://example.test/${id}.ogg`,
}));

const threeSounds: Sound[] = [
  ...sounds,
  { id: "three", name: "three", label: "three", category: "test", hash: "three", url: "https://example.test/three.ogg" },
];

function StrictModeWrapper({ children }: { children: ReactNode }) {
  return <StrictMode>{children}</StrictMode>;
}

class MockAudio extends EventTarget {
  src = "";
  currentTime = 0;
  duration = NaN;
  error: MediaError | null = null;
  pause = vi.fn();
  play = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
}

let audio: MockAudio;
beforeEach(() => {
  audio = new MockAudio();
  vi.stubGlobal("Audio", vi.fn(() => audio));
});
afterEach(() => vi.unstubAllGlobals());

describe("useAudioPlayer", () => {
  it("reports an audio element error and stops playing, then clears it on a new track", async () => {
    const { result } = renderHook(() => useAudioPlayer());
    act(() => result.current.playAll(sounds));
    expect(result.current.isPlaying).toBe(true);
    act(() => audio.dispatchEvent(new Event("error")));
    expect(result.current.isPlaying).toBe(false);
    expect(result.current.error).toEqual(expect.any(String));
    expect(result.current.error).not.toBe("");

    act(() => result.current.next());
    await waitFor(() => expect(result.current.current).toEqual(sounds[1]));
    expect(result.current.error).toBeNull();
  });

  it("exposes a human-readable error when play rejects with an unknown value", async () => {
    audio.play.mockRejectedValueOnce({ unexpected: true });
    const { result } = renderHook(() => useAudioPlayer());
    act(() => result.current.play(sounds[0]));
    await waitFor(() => expect(result.current.isPlaying).toBe(false));
    expect(result.current.error).toMatch(/unable to play/i);
  });

  it("ignores a prior track's late play rejection", async () => {
    let rejectOld!: (reason: unknown) => void;
    audio.play.mockImplementationOnce(() => new Promise<void>((_, reject) => { rejectOld = reject; }));
    const { result } = renderHook(() => useAudioPlayer());
    act(() => result.current.playAll(sounds));
    act(() => result.current.next());
    await act(async () => rejectOld("obsolete"));
    expect(result.current.current).toEqual(sounds[1]);
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it("resets progress, duration and error on a track switch even if URLs match", () => {
    const duplicateUrl = { ...sounds[1], url: sounds[0].url };
    const { result } = renderHook(() => useAudioPlayer());
    act(() => result.current.playAll([sounds[0], duplicateUrl]));
    act(() => {
      audio.duration = 42;
      audio.currentTime = 12;
      audio.dispatchEvent(new Event("loadedmetadata"));
      audio.dispatchEvent(new Event("timeupdate"));
      audio.dispatchEvent(new Event("error"));
    });
    expect(result.current.duration).toBe(42);
    expect(result.current.progress).toBe(12);
    act(() => result.current.next());
    expect(result.current.current).toEqual(duplicateUrl);
    expect(result.current.duration).toBe(0);
    expect(result.current.progress).toBe(0);
    expect(result.current.error).toBeNull();
  });

  it("releases all audio listeners when the hook unmounts", () => {
    const add = vi.spyOn(audio, "addEventListener");
    const remove = vi.spyOn(audio, "removeEventListener");
    const { unmount } = renderHook(() => useAudioPlayer());
    unmount();
    expect(add.mock.calls.map(([type]) => type).sort()).toEqual(["ended", "error", "loadedmetadata", "timeupdate"]);
    expect(remove.mock.calls).toEqual(add.mock.calls);
  });

  it("advances on ended and wraps only when looping", () => {
    const { result } = renderHook(() => useAudioPlayer());
    act(() => result.current.playAll(sounds));
    act(() => audio.dispatchEvent(new Event("ended")));
    expect(result.current.current).toEqual(sounds[1]);
    act(() => result.current.toggleLoop());
    act(() => audio.dispatchEvent(new Event("ended")));
    expect(result.current.current).toEqual(sounds[0]);
  });

  it("removes a track before the current one exactly once under StrictMode", () => {
    const { result } = renderHook(() => useAudioPlayer(), { wrapper: StrictModeWrapper });
    act(() => result.current.playAll(threeSounds));
    act(() => result.current.selectIndex(2));
    expect(result.current.current).toEqual(threeSounds[2]);
    act(() => result.current.removeFromQueue(threeSounds[0].id));
    expect(result.current.queue).toEqual([threeSounds[1], threeSounds[2]]);
    expect(result.current.index).toBe(1);
    expect(result.current.current).toEqual(threeSounds[2]);
  });

  it("applies batched removals without losing updates under StrictMode", () => {
    const { result } = renderHook(() => useAudioPlayer(), { wrapper: StrictModeWrapper });
    act(() => result.current.playAll(threeSounds));
    act(() => result.current.selectIndex(2));
    act(() => {
      result.current.removeFromQueue(threeSounds[0].id);
      result.current.removeFromQueue(threeSounds[1].id);
    });
    expect(result.current.queue).toEqual([threeSounds[2]]);
    expect(result.current.index).toBe(0);
    expect(result.current.current).toEqual(threeSounds[2]);
  });

  it("preserves queue behaviour when removing other positions", () => {
    const { result } = renderHook(() => useAudioPlayer(), { wrapper: StrictModeWrapper });
    act(() => result.current.playAll(threeSounds));

    // Missing id: no change.
    act(() => result.current.removeFromQueue("missing"));
    expect(result.current.queue).toEqual(threeSounds);
    expect(result.current.index).toBe(0);
    expect(result.current.current).toEqual(threeSounds[0]);

    // After current: index/current unchanged.
    act(() => result.current.removeFromQueue(threeSounds[2].id));
    expect(result.current.queue).toEqual([threeSounds[0], threeSounds[1]]);
    expect(result.current.index).toBe(0);
    expect(result.current.current).toEqual(threeSounds[0]);

    // Current (not last): next track slides into the same index.
    act(() => result.current.removeFromQueue(threeSounds[0].id));
    expect(result.current.queue).toEqual([threeSounds[1]]);
    expect(result.current.index).toBe(0);
    expect(result.current.current).toEqual(threeSounds[1]);
    expect(result.current.isPlaying).toBe(true);

    // Emptying the queue stops playback.
    act(() => result.current.removeFromQueue(threeSounds[1].id));
    expect(result.current.queue).toEqual([]);
    expect(result.current.current).toBeNull();
    expect(result.current.isPlaying).toBe(false);
  });

  it("steps back when removing the current last track", () => {
    const { result } = renderHook(() => useAudioPlayer(), { wrapper: StrictModeWrapper });
    act(() => result.current.playAll(threeSounds));
    act(() => result.current.selectIndex(2));
    act(() => result.current.removeFromQueue(threeSounds[2].id));
    expect(result.current.queue).toEqual([threeSounds[0], threeSounds[1]]);
    expect(result.current.index).toBe(1);
    expect(result.current.current).toEqual(threeSounds[1]);
  });

  it("stops at the end of a non-looping queue", () => {
    const { result } = renderHook(() => useAudioPlayer());
    act(() => result.current.playAll(sounds));
    act(() => result.current.next());
    expect(result.current.current).toEqual(sounds[1]);
    act(() => result.current.next());
    expect(result.current.current).toEqual(sounds[1]);
    expect(result.current.isPlaying).toBe(false);
    expect(audio.pause).toHaveBeenCalled();
  });
});
