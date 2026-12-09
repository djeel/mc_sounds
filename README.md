# MC Sounds

A fast, static web player to explore, search, and listen to every **Minecraft Java Edition** sound in your browser.

- Instant search with relevance ranking, scoped by category or favorites; All sounds opens the whole archive
- Floating player with a queue, play/pause, next/previous, loop, seek, and minimize
- Build a queue: add any sound, select an item, remove it, or play the visible results
- Persistent favorites (stored in `localStorage`)
- Copy the raw sound **asset path** for resource-pack workflows (not a `/playsound` event identifier)
- Open the audio file on Mojang's CDN in a new tab; browser download behavior depends on the CDN and browser
- Light/dark theme and keyboard `/` shortcut for search
- 100% static -- no backend, deployable anywhere

## How it works (and why no audio is committed)

Minecraft's audio is copyrighted by Mojang and **must not be redistributed**, so this repository contains **no `.ogg` files**.

Instead, the app uses Mojang's official, content-addressed asset system:

1. `scripts/update-sounds.mjs` reads the official [version manifest](https://piston-meta.mojang.com/mc/game/version_manifest_v2.json), resolves the asset index, and writes a small manifest (`public/sounds.json`) mapping each sound name to its SHA-1 hash.
2. At runtime the app resolves each hash to a URL on `resources.download.minecraft.net` and streams it through an `<audio>` element.

No Minecraft audio is ever stored or served by this project -- it is played directly from Mojang's servers, exactly as the game client fetches it.

## Quick start

```bash
npm install
npm run dev        # http://localhost:8080
```

The committed `public/sounds.json` is enough to run the app. To regenerate it for the latest (or a specific) Minecraft version:

```bash
npm run sounds:update            # latest release
npm run sounds:update -- 1.21.4  # a specific version id
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check the project |
| `npm test` | Run unit tests (Vitest) |
| `npm test:watch` | Run unit tests in watch mode |
| `npm run sounds:update` | Regenerate `public/sounds.json` from Mojang |

## Tech stack

React 18, TypeScript, Vite, Tailwind CSS, react-window (virtualized grid), Vitest

## Project structure

```
scripts/update-sounds.mjs    # Manifest generator (Mojang asset index -> public/sounds.json)
public/sounds.json           # Committed sound manifest (name -> hash)
src/
  app/config.ts              # Asset host + manifest URL
  features/
    sounds/                  # Manifest loading, asset resolving, filtering, types
    player/                  # Headless audio player + PlayerBar UI
    favorites/               # localStorage-backed favorites store
    theme/                   # Light/dark theme hook
  components/                # SoundCard, SoundGrid, Header, SearchBar, ThemeToggle, CategoryTabs
  lib/                       # Utilities (cn, format)
  pages/                     # Home, NotFound
  test/                      # Test utilities
```

## Product direction

See [PRODUCT.md](PRODUCT.md) for the audience, versioned sound-event mapping roadmap and donation boundary. [DESIGN.md](DESIGN.md) records the current visual tokens.

## Design system

The app uses a monospace typeface, high-contrast black/white palette with a green accent (`#1BD96A`), sharp corners, and no shadows. Component classes are defined in the CSS for consistent styling.

## Deployment

A GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and publishes to **GitHub Pages** on every push to `main`. Project pages are served from `/<repo>/`; the workflow sets `VITE_BASE=/mc_sounds/` accordingly. For a custom domain or user/org page, set `VITE_BASE=/`.

The project also includes Vercel configuration (`.vercel/`) for one-click deployment to Vercel. Any static host (Netlify, Cloudflare Pages) works too -- just `npm run build` and serve `dist/`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Licensed under the [GNU GPL v3.0](LICENSE).

## Disclaimer

Minecraft and all related sounds are copyright Mojang Studios / Microsoft. This project is an unofficial, fan-made tool and is not affiliated with or endorsed by Mojang. Audio is streamed from Mojang's official servers and is not redistributed by this project.
