# MC Sounds

A fast, static web player to explore, search, and listen to every **Minecraft Java Edition** sound in your browser.

- Instant search by sound name, asset path, category, or version-matched Java event ID; scope by category or favorites
- Floating player with a queue, play/pause, next/previous, loop, seek, minimize, and clear playback errors
- Build a queue: add any sound, select an item, remove it, or play the visible results
- Persistent favorites (stored in `localStorage`)
- Copy the raw sound **asset path** for resource-pack workflows (not a `/playsound` event identifier)
- For mapped assets, choose an actual Java event ID and copy `/playsound minecraft:<event> master @s`; sounds without verified event mappings do not offer a command
- Open the audio file on Mojang's CDN in a new tab; browser download behavior depends on the CDN and browser
- Light/dark theme and keyboard `/` shortcut for search
- 100% static -- no backend, deployable anywhere

## How it works (and why no audio is committed)

Minecraft's audio is copyrighted by Mojang and **must not be redistributed**, so this repository contains **no `.ogg` files**.

Instead, the app uses Mojang's official, content-addressed asset system:

1. `scripts/update-sounds.mjs` reads the official [version manifest](https://piston-meta.mojang.com/mc/game/version_manifest_v2.json), resolves the asset index, and writes `public/sounds.json` with asset names, SHA-1 hashes, and optional Java sound event IDs from the version-matched sound definitions.
2. At runtime the app resolves each hash to a URL on `resources.download.minecraft.net` and streams it through an `<audio>` element.

The manifest is tied to a Minecraft Java version. Event IDs are kept separate from asset paths and are never inferred from filenames. Assets with more than one mapped event require the user to select which event to use in the command. No Minecraft audio is stored or served by this project; it is played directly from Mojang's servers.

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

```text
scripts/update-sounds.mjs    # Mojang asset index and version-matched event mapping
public/sounds.json           # Committed manifest: asset name/hash and optional event IDs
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

See [PRODUCT.md](PRODUCT.md) for the audience, versioned sound-event mapping and donation boundary. [DESIGN.md](DESIGN.md) records the current visual tokens.

## Design system

The app uses a monospace typeface, high-contrast black/white palette with a green accent (`#1BD96A`), sharp corners, and no shadows. Component classes are defined in the CSS for consistent styling.

## Deployment

Production is hosted on the project VPS at [mcsounds.djeel.org](https://mcsounds.djeel.org) and served through Nginx. The repository's GitHub Actions workflow still builds and publishes a separate GitHub Pages site on pushes to `main`; that workflow does **not** deploy to or verify the production VPS. VPS releases are deployed and verified separately by the operator.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Licensed under the [GNU GPL v3.0](LICENSE).

## Disclaimer

Minecraft and all related sounds are copyright Mojang Studios / Microsoft. This project is an unofficial, fan-made tool and is not affiliated with or endorsed by Mojang. Audio is streamed from Mojang's official servers and is not redistributed by this project.
