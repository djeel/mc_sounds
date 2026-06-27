# Contributing to MC Sounds

Thanks for your interest in improving MC Sounds! This is a small, static front-end project — contributions of all sizes are welcome.

## Getting started

```bash
npm install
npm run dev
```

## Before opening a pull request

Please make sure all checks pass locally:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

These are the same checks CI runs on every pull request.

## Guidelines

- **Keep it static.** No backend services or runtime secrets. Sounds are resolved from Mojang's public asset servers.
- **Never commit Minecraft audio.** `.ogg` files are copyrighted by Mojang and must not be added to the repo. Only the generated `public/sounds.json` manifest (names + hashes) is committed.
- **Match the design system.** Monospace type, high-contrast black/white with the green accent (`#1BD96A`), sharp corners, no shadows. Use the existing tokens and `.btn` / `.sound-card` / `.tab` component classes rather than ad-hoc styles.
- **Type everything.** Avoid `any`; prefer explicit types on exported APIs and component props.
- **Add tests** for new pure logic (resolvers, filters, stores) and meaningful component behavior.
- **Conventional commits** (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`) keep the history readable.

## Updating the sound manifest

When a new Minecraft version ships:

```bash
npm run sounds:update            # latest release
npm run sounds:update -- 1.21.4  # a specific version
```

Commit the regenerated `public/sounds.json` in its own commit.

## Reporting bugs

Open an issue with steps to reproduce, your browser, and (if relevant) the affected sound or category.
