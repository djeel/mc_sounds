import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  soundCount: number;
  favoritesCount: number;
  version: string | null;
}

const logoUrl = `${import.meta.env.BASE_URL}favicon.svg`;

export function Header({ soundCount, favoritesCount, version }: HeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="leading-tight">
        <h1 className="text-xl font-bold tracking-tight">MC Sounds</h1>
        {version && (
          <p className="text-[10px] text-muted-foreground">
            Minecraft {version}
          </p>
        )}
      </div>

      <div className="flex items-center gap-4">
        <p className="hidden text-xs text-muted-foreground sm:block">
          {soundCount.toLocaleString()} sounds · {favoritesCount} favorites
        </p>
        <ThemeToggle />
        <img
          src={logoUrl}
          alt="MC Sounds logo"
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 border border-border"
        />
      </div>
    </div>
  );
}
