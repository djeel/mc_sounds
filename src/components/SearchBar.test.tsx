import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBar } from "./SearchBar";

describe("SearchBar", () => {
  it("provides a named non-auth search field without autocomplete suggestions", () => {
    render(<SearchBar value="" onChange={vi.fn()} />);
    expect(screen.getByRole("searchbox", { name: /search sounds/i })).toHaveAttribute("name", "sound-search");
    expect(screen.getByRole("searchbox", { name: /search sounds/i })).toHaveAttribute("autocomplete", "off");
  });

  it("focuses with slash and clears with Escape", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<SearchBar value="cave" onChange={onChange} />);
    await user.keyboard("/");
    expect(screen.getByRole("searchbox", { name: /search sounds/i })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onChange).toHaveBeenCalledWith("");
  });
});
