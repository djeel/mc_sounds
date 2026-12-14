import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  version: string | null;
}

const logoUrl = `${import.meta.env.BASE_URL}favicon.svg`;

export function Header({ version }: HeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3">
        <img src={logoUrl} alt="" width={36} height={36} className="h-9 w-9 shrink-0 border border-border" />
        <div className="min-w-0 leading-none">
          <p className="text-base font-bold tracking-[-0.06em] sm:text-lg">MC <span className="text-primary">/</span> SOUNDS</p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">The sound index</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {version && <p className="hidden border-r border-border pr-3 text-xs text-muted-foreground sm:block">Java {version}</p>}
        <ThemeToggle />
      </div>
    </div>
  );
}
