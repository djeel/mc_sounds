import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SoundCard } from "./SoundCard";
import { buildSound } from "@/features/sounds/assetResolver";

const sound = buildSound({ name: "block/stone/break1", hash: "ab12" });
const multiEventSound = buildSound({
  name: "ambient/nether/crimson_forest/addition1",
  hash: "cd34",
  events: ["ambient.crimson_forest.additions", "ambient.warped_forest.additions"],
});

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

  it("keeps asset paths and command identifiers untranslated", async () => {
    const user = userEvent.setup();
    renderCard({ sound: multiEventSound });
    expect(screen.getByText("ambient/nether/crimson_forest/addition1")).toHaveAttribute("translate", "no");

    await user.click(screen.getByRole("button", { name: /create \/playsound command/i }));
    const eventSelect = screen.getByRole("combobox", { name: /sound event/i });
    expect(screen.getByRole("option", { name: "ambient.crimson_forest.additions" })).toHaveAttribute("translate", "no");
    await user.selectOptions(eventSelect, "ambient.warped_forest.additions");
    expect(screen.getByText("/playsound minecraft:ambient.warped_forest.additions master @s")).toHaveAttribute("translate", "no");
  });

  it("reports clipboard failure without claiming it copied", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("blocked"));
    renderCard();
    await user.click(screen.getByRole("button", { name: /copy asset path/i }));
    expect(screen.getByRole("status")).toHaveTextContent("Copy failed");
  });

  it("copies only the selected mapped event as a literal playsound command", async () => {
    const user = userEvent.setup();
    const copy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    renderCard({ sound: multiEventSound });

    await user.click(screen.getByRole("button", { name: /create \/playsound command/i }));
    const eventSelect = screen.getByRole("combobox", { name: /sound event/i });
    expect(eventSelect).toHaveValue("");
    expect([...eventSelect.querySelectorAll("option")].map((option) => option.value)).toEqual([
      "",
      "ambient.crimson_forest.additions",
      "ambient.warped_forest.additions",
    ]);
    expect(screen.getByRole("button", { name: /copy command/i })).toBeDisabled();
    await user.selectOptions(eventSelect, "ambient.warped_forest.additions");
    expect(screen.getByRole("button", { name: /copy command/i })).toBeEnabled();
    expect(screen.getByText("/playsound minecraft:ambient.warped_forest.additions master @s")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /copy command/i }));
    expect(copy).toHaveBeenCalledWith("/playsound minecraft:ambient.warped_forest.additions master @s");
    expect(screen.getByRole("status")).toHaveTextContent("Command copied");
  });

  it("keeps scroll chaining inside the command dialog", async () => {
    const user = userEvent.setup();
    renderCard({ sound: multiEventSound });
    await user.click(screen.getByRole("button", { name: /create \/playsound command/i }));
    expect(screen.getByRole("dialog")).toHaveClass("overscroll-contain");
  });

  it("reports command clipboard failure without claiming success", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("blocked"));
    renderCard({ sound: multiEventSound });

    await user.click(screen.getByRole("button", { name: /create \/playsound command/i }));
    await user.selectOptions(screen.getByRole("combobox", { name: /sound event/i }), "ambient.crimson_forest.additions");
    await user.click(screen.getByRole("button", { name: /copy command/i }));

    expect(screen.getByRole("status")).toHaveTextContent("Copy failed");
    expect(screen.queryByText("Command copied")).not.toBeInTheDocument();
  });

  it("does not offer a playsound command when the manifest has no mapped event", () => {
    renderCard();
    expect(screen.queryByRole("button", { name: /create \/playsound command/i })).not.toBeInTheDocument();
  });

  it("opens audio externally rather than promising a download", () => {
    renderCard();
    const link = screen.getByRole("link", { name: /open audio file/i });
    expect(link).toHaveAttribute("href", sound.url);
    expect(link).not.toHaveAttribute("download");
  });
});
