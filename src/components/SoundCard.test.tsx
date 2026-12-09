import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SoundCard } from "./SoundCard";
import { buildSound } from "@/features/sounds/assetResolver";

const sound = buildSound({ name: "block/stone/break1", hash: "ab12" });

afterEach(() => vi.restoreAllMocks());

function renderCard(overrides: Partial<Parameters<typeof SoundCard>[0]> = {}) {
  const props = {
    sound,
    isCurrent: false,
    isPlaying: false,
    isFavorite: false,
    onPlay: vi.fn(),
    onToggleFavorite: vi.fn(),
    onAddToQueue: vi.fn(),
    ...overrides,
  };
  render(<SoundCard {...props} />);
  return props;
}

describe("SoundCard", () => {
  it("renders the label and category", () => {
    renderCard();
    expect(screen.getByText("Break1")).toBeInTheDocument();
    expect(screen.getByText("block")).toBeInTheDocument();
  });

  it("calls onPlay when the play button is clicked", async () => {
    const props = renderCard();
    await userEvent.click(screen.getByRole("button", { name: /play break1/i }));
    expect(props.onPlay).toHaveBeenCalledWith(sound);
  });

  it("shows a pause control when current and playing", () => {
    renderCard({ isCurrent: true, isPlaying: true });
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });

  it("calls onToggleFavorite with the sound id", async () => {
    const props = renderCard();
    await userEvent.click(
      screen.getByRole("button", { name: /add to favorites/i }),
    );
    expect(props.onToggleFavorite).toHaveBeenCalledWith(sound.id);
  });

  it("copies the asset path, not a game event or command", async () => {
    const user = userEvent.setup();
    const copy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    renderCard();
    await user.click(screen.getByRole("button", { name: /copy asset path/i }));
    expect(copy).toHaveBeenCalledWith("block/stone/break1");
    expect(screen.getByRole("status")).toHaveTextContent("Asset path copied");
  });

  it("reports clipboard failure without claiming it copied", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("blocked"));
    renderCard();
    await user.click(screen.getByRole("button", { name: /copy asset path/i }));
    expect(screen.getByRole("status")).toHaveTextContent("Copy failed");
  });

  it("opens audio externally rather than promising a download", () => {
    renderCard();
    const link = screen.getByRole("link", { name: /open audio file/i });
    expect(link).toHaveAttribute("href", sound.url);
    expect(link).not.toHaveAttribute("download");
  });
});
