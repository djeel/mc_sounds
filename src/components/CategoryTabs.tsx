import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { ALL_TAB, FAVORITES_TAB } from "@/features/sounds/filter";

interface CategoryTabsProps {
  categories: string[];
  active: string;
  favoritesCount: number;
  soundCount: number;
  onSelect: (category: string) => void;
}

export function CategoryTabs({
  categories,
  active,
  favoritesCount,
  soundCount,
  onSelect,
}: CategoryTabsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 overscroll-x-contain" role="group" aria-label="Filter sound categories">
      <button
        type="button"
        aria-pressed={active === ALL_TAB}
        onClick={() => onSelect(ALL_TAB)}
        className={cn("tab", active === ALL_TAB && "btn-active")}
      >
        All sounds <span className="text-xs opacity-70">{soundCount.toLocaleString()}</span>
      </button>
      <button
        type="button"
        aria-pressed={active === FAVORITES_TAB}
        onClick={() => onSelect(FAVORITES_TAB)}
        className={cn("tab", active === FAVORITES_TAB && "btn-active")}
      >
        <Heart className="h-4 w-4" aria-hidden />
        Favorites <span className="text-xs opacity-70">{favoritesCount}</span>
      </button>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={active === category}
          onClick={() => onSelect(category)}
          className={cn("tab capitalize", active === category && "btn-active")}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
