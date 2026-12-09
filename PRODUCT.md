# MC Sounds / product direction

## Promise
Help Minecraft Java creators locate, preview, and reference a sound asset without searching game files. A fast sound browser first, not a generic music player.

## Primary audience
Datapack, map, resource-pack and plugin makers. Casual listeners can browse without an account.

## Surfaces
- Discover: name/path search, scoped category filters, favorites, visible result count.
- Preview: direct Mojang CDN playback, queue and seek; report playback failures clearly.
- Use: copy the **asset path**. Asset paths are not `/playsound` event identifiers; never fabricate a game command from them.
- Trust: version label, unofficial affiliation disclosure, no hosted audio files.

## Next verified milestones
1. Map Java sound event identifiers to their actual audio variants from the versioned Minecraft sound definitions. Only then enable valid `/playsound` snippets; test version differences.
2. Add direct links to filtered sounds and a version-update CI check; preserve old-version behavior deliberately.
3. Test player failures, queue size, keyboard navigation, and reduced motion in a real browser; keep the compact mobile player from covering results.
4. After audience feedback, consider French localization and a contribution page.

## Sustainability boundary
Keep browsing and playback free. Do not insert a donation link until a platform/URL is supplied and the current Minecraft Usage Guidelines have been reviewed for this exact fan-site use. No exclusive Minecraft assets, copied branding, or donor-only sound access. This project is not affiliated with Mojang Studios or Microsoft.
