import { useLayoutEffect, useRef, useState } from "react";
import { FixedSizeGrid, type GridChildComponentProps } from "react-window";
import { SoundCard } from "./SoundCard";
import type { Sound } from "@/features/sounds/types";

const MIN_COLUMN_WIDTH = 240;
const ROW_HEIGHT = 168;
const SCROLLBAR_GUTTER = 16;

interface SoundGridProps {
  sounds: Sound[];
  currentId: string | null;
  isPlaying: boolean;
  favorites: ReadonlySet<string>;
  onPlay: (sound: Sound) => void;
  onToggleFavorite: (id: string) => void;
  onAddToQueue: (sound: Sound) => void;
}

interface CellData extends Omit<SoundGridProps, "sounds"> {
  sounds: Sound[];
  columnCount: number;
}

function useElementSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, ...size };
}

function Cell({ columnIndex, rowIndex, style, data }: GridChildComponentProps<CellData>) {
  const { sounds, columnCount, currentId, isPlaying, favorites } = data;
  const index = rowIndex * columnCount + columnIndex;
  const sound = sounds[index];
  if (!sound) return null;

  return (
    <div style={style} className="p-1.5">
      <SoundCard
        sound={sound}
        isCurrent={currentId === sound.id}
        isPlaying={isPlaying}
        isFavorite={favorites.has(sound.id)}
        onPlay={data.onPlay}
        onToggleFavorite={data.onToggleFavorite}
        onAddToQueue={data.onAddToQueue}
      />
    </div>
  );
}

export function SoundGrid(props: SoundGridProps) {
  const { sounds } = props;
  const { ref, width, height } = useElementSize();

  const usableWidth = Math.max(0, width - SCROLLBAR_GUTTER);
  const columnCount = Math.max(1, Math.floor(usableWidth / MIN_COLUMN_WIDTH));
  const columnWidth = usableWidth > 0 ? Math.floor(usableWidth / columnCount) : MIN_COLUMN_WIDTH;
  const rowCount = Math.ceil(sounds.length / columnCount);

  return (
    <div ref={ref} className="h-full w-full">
      {width > 0 && height > 0 && (
        <FixedSizeGrid<CellData>
          columnCount={columnCount}
          columnWidth={columnWidth}
          rowCount={rowCount}
          rowHeight={ROW_HEIGHT}
          width={width}
          height={height}
          itemData={{ ...props, columnCount }}
          itemKey={({ columnIndex, rowIndex }) => {
            const index = rowIndex * columnCount + columnIndex;
            return sounds[index]?.id ?? `empty-${rowIndex}-${columnIndex}`;
          }}
        >
          {Cell}
        </FixedSizeGrid>
      )}
    </div>
  );
}
