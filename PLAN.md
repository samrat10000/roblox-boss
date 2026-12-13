# FOGLINE production plan: Studio plus Blender

Decided 13 December 2026: build the world in Roblox Studio and make the hero pieces in Blender (option 2 of four that were weighed). Reasons in one line each:

1. Studio gives the moody reel look fast: fog, lighting, materials, particles and a camera script, built by Claude through Studio's built-in MCP server.
2. Studio parts look blocky up close, so the pieces the camera lingers on (the train, the characters) are modelled in Blender and imported.
3. Blender only would look more cinematic but stop looking like Roblox, which is part of the hook. A three.js web page is fine for planning, not for final pictures.

## 1 Who does what

| Who | Does | Does not |
|---|---|---|
| Codex | Planning docs and the look-and-feel site (`planning/`, `site/`) | Build in Studio or Blender |
| Claude | Studio builds through the MCP server, Blender Python scripts, kit assembly | Decide story or design without Sam |
| Sam | Decides, checks every Blender model by eye, runs Studio and Blender on their own computer, edits the reels | |

## 2 The Studio and Blender split

| Built in Roblox Studio | Built in Blender, then imported |
|---|---|
| Terrain, ridge and retaining walls | Toy-train locomotive and coach (PBR, SurfaceAppearance) |
| Track modules, platform, roads, stairs | Corrugated tin roof and carved valance trim |
| Wall kit (plaster, timber, doors, windows) | Deodar pines |
| Street furniture, signboards (SurfaceGui text) | Hotel Paradiso's carved front |
| Lighting presets (Future, Atmosphere, ColorCorrection, Bloom) | Character bodies, hair modules, layered clothing with cages |
| Particles: fog, steam, drizzle, breath vapour | Face decal textures (painted, eight per character) |
| Cutscene camera script that plays a shot list | |

## 3 The first 10 assets, in dependency order

Each one is checked in Studio before the next starts. Full reasons in `research/reels-report.md` section 1.4.

1. **Scale and lighting test place.** 2-stud grid, two stand-in avatars, a door frame, a step, dawn-fog and night-rain lighting presets. Studio. Small.
2. **Material library.** Eight MaterialVariants: wet asphalt, mossy stone, whitewashed plaster, dark timber, board-formed concrete, corrugated tin (three colours on one base), rusted iron. Studio. Medium.
3. **Ridge terrain and stone retaining wall module.** Studio. Medium.
4. **Track module set.** 16-stud straight, 22.5-degree curve at 64-stud radius, buffer stop, level crossing, 4-stud gauge. Studio, with a Blender rail profile if parts look thin. Medium.
5. **Platform module.** Coping edge with painted line, stone paving, ramp end. Studio. Small.
6. **Building wall and roof kit**, assembled into the station building. Studio walls, Blender roof and valance. Medium.
7. **Street furniture.** Sodium lamp post with a real light, bench, station name board, dustbin, railing. Studio. Small.
8. **Toy train.** Original narrow-gauge steam locomotive and one coach, headlamp, lit windows, steam vents. Blender. Large.
9. **First character (Meher, placeholder).** Base body, eight face decals, one layered hairstyle, one hill-town outfit. Blender plus Studio Avatar Setup. Large.
10. **Atmosphere and camera pack.** Rolling fog, steam, drizzle, breath, lamp light shafts, cutscene camera. Studio particles and Luau. Medium.

The second character (Kabir, placeholder) follows 9 on the same body and kit.

## 4 The vertical slice: Platform 1 at dawn

About 28 seconds on Dhundgarh station's platform, thick fog, light drizzle. Shot list in `research/reels-report.md` section 11. It tests four things at once:

1. Fog and materials make simple geometry read as real.
2. The soft cast sits well in that realism.
3. Warm lamps against cold fog work.
4. The camera script cuts like the reels.

Minimum assets: terrain patch and wall, three track straights and a buffer stop, platform, station front, two lamp posts, one bench, the name board, locomotive and one coach, both leads, the dawn-fog preset, steam, drizzle, breath vapour, the camera rig, one title card.

## 5 Phases

Each phase can be checked on its own before the next.

1. **Plan and look (Codex).** Planning docs plus the look site. Done when Sam has signed off the palette, the map, both lead sheets and the slice shot boards.
2. **Test place (Claude in Studio).** Assets 1 and 2. Done when a screenshot of the test place in dawn fog matches the look site's mood board.
3. **Set (Claude in Studio).** Assets 3 to 7. Done when the empty platform scene reads as real in fog.
4. **Hero pieces (Claude scripts Blender, Sam checks).** Assets 8 and 9, then Kabir. Done when each imports cleanly and holds up in a close-up.
5. **Slice (Claude in Studio).** Asset 10, staging, camera script, capture. Done when the 28-second capture plays end to end.
6. **Edit (Sam).** Titles, grade and sound outside Roblox.

## 6 License rules

1. **CC0 (KayKit, Kenney, Quaternius, Poly Haven, Rail Island):** use freely, no credit needed. Don't resell the raw files.
2. **CC BY (some Sketchfab props):** allowed, but every one needs a credit line. Keep a credits list from the first import.
3. **Roblox-only assets are a risk for an owned series.** Roblox's help page says R6 and R15 avatars are for on-platform use, and Creator Store assets are licensed for Roblox games. No Roblox page grants a license for monetised videos. So the leads, the train and every recognisable piece are original. Creator Store assets are fine for blocking only.
4. **Free-but-unclear licenses** (devforum packs with no license stated): blocking only, never in a final shot.
5. **AI-made packs** (the 3dassets.dev bazaar, the Fab desi street sample): look at each piece before using it; prefer them for layout studies.
6. **Nothing from the reels is copied.** They show principles (fog layers, cut rhythm, layered clothes), not designs to reuse. No outfit codes, brand names or characters from them.

## 7 Known gaps

1. **Reel 5 was never seen.** It is age-locked on Instagram and has no public copy.
2. **No sound was heard.** Music notes come from audio labels and captions only.
3. **No styled walk was observed.** The walk cycle in the report (short stride, small bounce, smooth, not springy) is a proposal.
4. **Frames are low resolution** (about 342 by 606 pixels), so texture detail was not readable. They are also kept out of this repo while it is public.
5. **No reel shows Indian hill-town architecture.** Station, hotel, bazaar and train designs must come from photos of real hill towns, reworked into original designs.
6. **The 3D kit preview page was never seen rendering** in a real browser (no WebGL where it was built).
