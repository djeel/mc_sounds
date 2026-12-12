# MC Sounds / product direction

## Promise
Help Minecraft Java creators locate, preview, and reference a sound asset without digging through game files. A fast sound browser first, not a generic music player.

## Primary audience
Datapack, map, resource-pack and plugin makers. Casual listeners can browse without an account.

## Surfaces
- Discover: search by sound name, asset path, category, or version-matched Java event ID; filter by category and favorites.
- Preview: stream audio from Mojang's CDN with queue, seek, repeat, compact player, and clear playback errors.
- Use: copy the literal asset path for resource-pack workflows. Where the versioned Mojang manifest maps a Java event, select an actual event ID and copy a `/playsound minecraft:<event> master @s` command. Asset paths and event IDs are different identifiers; never infer one from the other. When several events map to one asset, make the user choose. For unmapped assets, do not offer a command.
- Trust: show the Minecraft version, identify the tool as unofficial, and do not host or redistribute audio.

## Next verified milestones
1. Add direct links to filtered sounds and a version-update CI check; preserve old-version behavior deliberately.
2. Test keyboard navigation, reduced motion, and the compact mobile player covering results in a real browser; gather creator feedback before adding more workflow tools.
3. Consider French localization and a contribution page after audience feedback.

## Sustainability boundary
Keep browsing and playback free. Do not insert a donation link until a platform/URL is supplied and the current Minecraft Usage Guidelines have been reviewed for this exact fan-site use. No exclusive Minecraft assets, copied branding, or donor-only sound access. This project is not affiliated with Mojang Studios or Microsoft.
