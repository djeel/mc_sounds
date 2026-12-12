import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Escape" && document.activeElement === inputRef.current) {
        onChange("");
        return;
      }
      const target = event.target as HTMLElement;
      if (event.key === "/" && !target.closest("input, textarea, select, [contenteditable='true']")) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onChange]);

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        ref={inputRef}
        type="search"
        name="sound-search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search names, asset paths, Java event IDs…"
        aria-label="Search sounds"
        className="w-full border border-border bg-card py-4 pl-12 pr-24 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary"
      />
      {value ? (
        <button type="button" onClick={() => { onChange(""); inputRef.current?.focus(); }} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" aria-hidden />
        </button>
      ) : (
        <span aria-hidden className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 border border-border px-2 py-1 text-[11px] text-muted-foreground sm:block">/ to search</span>
      )}
    </div>
  );
}
