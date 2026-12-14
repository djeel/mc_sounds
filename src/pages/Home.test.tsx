import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { buildSound } from "@/features/sounds/assetResolver";
import Home from "./Home";

const sounds = [
  buildSound({ name: "ambient/cave/cave1", hash: "aa" }),
  buildSound({ name: "block/stone/break1", hash: "bb" }),
];

vi.mock("@/features/sounds/useSoundLibrary", () => ({
  useSoundLibrary: () => ({ status: "ready", library: { sounds, categories: ["ambient", "block"], version: "26.2" } }),
}));
vi.mock("@/features/favorites/favoritesStore", () => ({
  useFavorites: () => new Set<string>(),
  favoritesStore: { prune: vi.fn(), getSnapshot: () => new Set<string>(), toggle: vi.fn() },
}));
vi.mock("@/features/player/useAudioPlayer", () => ({
  useAudioPlayer: () => ({ current: null, isPlaying: false, playAll: vi.fn() }),
}));
vi.mock("@/components/SoundGrid", () => ({
  SoundGrid: ({ sounds }: { sounds: unknown[] }) => <p data-testid="grid-size">{sounds.length} visible</p>,
}));
vi.mock("@/features/player/PlayerBar", () => ({ PlayerBar: () => null }));
vi.mock("@/components/ThemeToggle", () => ({ ThemeToggle: () => null }));

describe("Home", () => {
  it("keeps the introduction creator-focused and the library primary", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Minecraft sound index" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Sound library" })).toBeInTheDocument();
    expect(screen.getByText((_, element) => element?.tagName === "P" && element.textContent?.replace(/\s+/g, " ") === "2 assets · Java 26.2")).toBeInTheDocument();
  });

  it("opens the complete library instead of hiding most sounds", () => {
    render(<Home />);
    expect(screen.getByTestId("grid-size")).toHaveTextContent("2 visible");
    expect(screen.getByRole("button", { name: /all sounds/i })).toHaveAttribute("aria-pressed", "true");
  });
});
