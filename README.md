<div align="center">

# mc_sounds

**Every Minecraft sound. Search it, play it, copy the command.**

A fast, static web player to explore, search and listen to every Minecraft Java Edition sound in your browser. Live at [mcsounds.djeel.org](https://mcsounds.djeel.org). No backend, no audio files in the repo.

![React 18](https://img.shields.io/badge/React-18-000000?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-7C3AED?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-7C3AED?style=flat-square)
![License](https://img.shields.io/badge/License-GPL%20v3-7C3AED?style=flat-square)

[Why mc_sounds](#why-mc_sounds) · [What it does](#what-it-does) · [Install](#install) · [How it works](#how-it-works) · [Configuration](#configuration) · [Known limits](#known-limits) · [License](#license)

**English** · [Français](README.fr.md)

</div>

---

## Why mc_sounds

Finding one sound in Minecraft means digging through asset indexes by hand. MC Sounds puts the whole library behind instant search, with the exact `/playsound` command ready to copy, and streams audio straight from Mojang's servers so nothing copyrighted is redistributed.

## What it does

- **Instant search** by sound name, asset path, category or version-matched Java event ID. Scope by category or favorites, `/` focuses search.
- **Floating player** with a queue: play/pause, next/previous, loop, seek, minimize, clear playback errors. Add any sound, play the visible results.
- **Persistent favorites** in `localStorage`, light/dark theme.
- **Copy the raw asset path** for resource-pack workflows (not a `/playsound` event identifier).
- **Copy a real command**: for mapped assets, pick an actual Java event ID and copy `/playsound minecraft:<event> master @s`. No verified mapping, no command offered.
- **Open on Mojang's CDN** in a new tab.
- Virtualized grid (`react-window`), monospace type, black/white palette with green accent `#1BD96A`, sharp corners, no shadows.

## Install

```bash
npm install
npm run dev        # http://localhost:8080
```

The committed `public/sounds.json` is enough to run the app. Regenerate it for the latest or a specific Minecraft version:

```bash
npm run sounds:update            # latest release
npm run sounds:update -- 1.21.4  # a specific version id
```

| Script | Description |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` / `npm run typecheck` | ESLint / type-check |
| `npm test` | Unit tests (Vitest) |
| `npm run sounds:update` | Regenerate `public/sounds.json` from Mojang |

## How it works

Minecraft audio is copyrighted by Mojang and must not be redistributed, so this repo contains no `.ogg` files. Instead:

```
scripts/update-sounds.mjs > Mojang version manifest > asset index
  > public/sounds.json (asset names, SHA-1 hashes, optional Java event IDs)
browser > resources.download.minecraft.net (hash resolved to URL) > <audio> stream
```

Event IDs stay separate from asset paths and are never inferred from filenames. Assets with several mapped events ask you to pick which event the command uses. Structure: `src/features/` (sounds, player, favorites, theme), `src/components/`, `src/pages/`, config in `src/app/config.ts`.

## Configuration

Nothing to configure to run it. Product direction in `PRODUCT.md`, visual tokens in `DESIGN.md`, contributing in `CONTRIBUTING.md`. Production is served from the VPS over Nginx: GitHub Actions verifies code but does not deploy, VPS releases are deployed separately.

## Known limits

- The manifest is tied to one Minecraft Java version at a time: regenerate `sounds.json` to move versions.
- Browser download behaviour for CDN files depends on the CDN and the browser.
- Unofficial fan-made tool, not affiliated with or endorsed by Mojang. Minecraft and all related sounds are copyright Mojang Studios / Microsoft.

## License

GNU GPL v3.0, see [`LICENSE`](LICENSE).
