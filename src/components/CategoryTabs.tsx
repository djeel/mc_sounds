import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { FAVORITES_TAB } from "@/features/sounds/filter";

interface CategoryTabsProps {
  categories: string[];
  active: string;
  favoritesCount: number;
  onSelect: (category: string) => void;
}

export function CategoryTabs({
  categories,
  active,
  favoritesCount,
  onSelect,
}: CategoryTabsProps) {
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1"
      role="tablist"
      aria-label="Sound categories"
    >
      <button
        type="button"
        role="tab"
        aria-selected={active === FAVORITES_TAB}
        onClick={() => onSelect(FAVORITES_TAB)}
        className={cn("tab", active === FAVORITES_TAB && "btn-active")}
      >
        <Heart className="h-4 w-4" aria-hidden />
        Favorites
        <span className="text-xs opacity-70">{favoritesCount}</span>
      </button>

      {categories.map((category) => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={active === category}
          onClick={() => onSelect(category)}
          className={cn(
            "tab capitalize",
            active === category && "btn-active",
          )}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
