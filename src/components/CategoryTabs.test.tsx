import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CategoryTabs } from "./CategoryTabs";
import { ALL_TAB } from "@/features/sounds/filter";

describe("CategoryTabs", () => {
  it("offers an All view and identifies the selected filter", async () => {
    const onSelect = vi.fn();
    render(
      <CategoryTabs
        categories={["ambient", "block"]}
        active={ALL_TAB}
        favoritesCount={2}
        soundCount={42}
        onSelect={onSelect}
      />,
    );
    expect(screen.getByRole("button", { name: /all sounds/i })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: /block/i }));
    expect(onSelect).toHaveBeenCalledWith("block");
  });
});
