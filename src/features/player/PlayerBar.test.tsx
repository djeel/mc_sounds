import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { buildSound } from "@/features/sounds/assetResolver";
import type { AudioPlayer } from "./useAudioPlayer";
import { PlayerBar } from "./PlayerBar";

const sound = buildSound({ name: "ambient/cave/cave1", hash: "aa" });

afterEach(() => vi.unstubAllGlobals());

describe("PlayerBar", () => {
  it("starts compact on narrow screens with a playable control", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));
    const togglePlay = vi.fn();
    const player = {
      current: sound, queue: [sound], index: 0, isPlaying: true,
      isLooping: false, progress: 0, duration: 3, togglePlay,
    } as unknown as AudioPlayer;
    render(<PlayerBar player={player} favorites={new Set()} onToggleFavorite={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Expand player" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });
});
