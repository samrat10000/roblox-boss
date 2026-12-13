# FOGLINE — Free Roblox-style animation and asset research

Handoff for Claude · Research checked December 2026

## Project context

FOGLINE is Sam’s original animated series set in Dhundgarh, an Indian hill town reached by an old narrow-gauge toy train. The visual direction is blocky character animation against painterly sets, warm hotel lamplight, cold evening fog, steep bazaar stairs, pine forest and tea gardens. Kabir and Meher are cousins staying with Nani Roop at Hotel Paradiso (Est. 1911). The fog arrives at 6:40, the fourth floor is locked, and a hidden railway timetable drives the mystery. Use the show’s own cast, settings, creatures, props, dialogue and story beats. Gravity Falls and the short-form examples below are references for pacing, structure and visual clarity.

The production goal is to reuse existing motion, set dressing and background assets so custom work goes into the leads, character acting, signature locations and story props. The suggested default is Blender for rendered episodes and Roblox Studio when a shot specifically requires native Roblox rigs or playback.

## Start here

| Priority | Download | Use |
| --- | --- | --- |
| 1 | [KayKit Character Animations](https://kaylousberg.itch.io/kaykit-character-animations) | The free FBX/glTF clips give us walks, idles, sneaking, sitting and simple gestures. Retarget a small set onto one shared, articulated blocky rig. |
| 2 | [Rail Island Factory — Darjeeling Himalayan Railway B-class](https://factory.railisland.com/model/proc-vehicle-dhr-b-class/) | Free CC0 procedural GLB, listed at 6,530 triangles. Use as a starting point for the toy train silhouette. Give Dhundgarh its own livery and detailing. |
| 3 | [Kenney Train Kit](https://kenney.nl/assets/train-kit) | 100 CC0 files, including tracks and rolling stock. [Alternate download from Kenney’s OpenGameArt post](https://opengameart.org/content/train-kit). |
| 4 | [KayKit Forest Nature Pack](https://kaylousberg.itch.io/kaykit-forest) | 100+ free CC0 low-poly trees, rocks and foliage pieces. Build a forest corridor and reuse it along the line. The publisher marks the pack as made without generative AI. |
| 5 | [Kenney Furniture Kit](https://kenney.nl/assets/furniture-kit) and [Chai Corner](https://sketchfab.com/3d-models/chai-corner-475792b8b654445abb1d68e7dcc18596) | CC0 hotel filler from Kenney. CC BY stove, kettle, kulhars, tea tin and tray for Pappu’s stall. |

## Character animation and rigs

| Source | Free download, format and practical use |
| --- | --- |
| [KayKit Character Animations](https://kaylousberg.itch.io/kaykit-character-animations) | **161 free CC0 clips**, shipped in FBX and glTF. Covers movement, interactions, waving, cheering, sitting and lying down. The native Blender source is paid. The clips target KayKit rigs, so transfer them to FOGLINE’s rig and check contacts. |
| [Adobe Mixamo](https://www.mixamo.com/) · [Adobe FAQ](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Free with an Adobe ID. Auto-rigging and motion for bipedal humanoids. Adobe’s FAQ permits royalty-free use in commercial projects, including films. Useful for human gestures and alternate movement. |
| [Quaternius Universal Animation Library](https://quaternius.itch.io/universal-animation-library) | Free CC0 Standard download. Start here for general movement. The 120+ figure is the full pack count and the native Blender source is paid. |
| [Quaternius Universal Animation Library 2](https://quaternius.itch.io/universal-animation-library-2) | Free CC0 Standard download. The full pack advertises 130+ clips, including more unusual locomotion and physical actions. Check the actual free ZIP before planning around a particular clip. |
| [CMU Graphics Lab Motion Capture Database](https://mocap.cs.cmu.edu/) | Large free motion-capture archive for unusual actions. The university permits inclusion in commercially sold products. BVH conversions are linked from the database, and generally take more cleanup than a ready-made game clip. |
| [Roblox R6 Run + Walk](https://devforum.roblox.com/t/r6-run-walk-animations/2484804) | Free community `.rbxm` with two native R6 cycles. The author says credit is optional. Start here for strictly classic R6 movement inside Studio. |
| [Classic Roblox Animations for R15](https://devforum.roblox.com/t/r15-classic-roblox-animations-2010s/3162361) | Free `.rbxm` and Creator Store listing. Recreates classic movement on an R15 rig. The author says credit is optional. |
| [Roblox R15 Movement Pack](https://devforum.roblox.com/t/r15-animation-pack/2690333) | Free Studio `.rbxm` with walk, run, jump, fall, climb and idle. The author requests credit for game use. |
| [Roblox Rig Generator](https://create.roblox.com/docs/studio/rig-builder) | Official shortcut to insert a stock R6 or R15 rig. Strict R6 has rigid limbs with limited articulation. A blocky humanoid with elbow and knee articulation makes phone handling, seated acting and two-handed props easier in Blender. |

The advertised [202+ Roblox clip bundle](https://devforum.roblox.com/t/6-r15-animation-pack-%E2%80%93-202-combat-gun-movement/4990876) provides [about 30 free sample clips](https://beanystudios.itch.io/free-sample-r6-r15-combat-movement-animation-pack-20-animations). The sample’s stated license covers Roblox games. Keep it as a Studio option and use the CC0 or explicitly film-licensed libraries for rendered episodes.

## Set dressing, crowds, reference and sound

| Source | Use and license notes |
| --- | --- |
| [Desi Street Market Free Sample](https://www.fab.com/listings/d92b9225-10be-469d-a9bc-2423d7fb148b) | Five flat-shaded props including a chai stall, charpai, matka, crates and spice sacks. [Fab Standard License](https://www.fab.com/eula) allows use in compatible tools and restricts standalone asset redistribution. |
| [Indian Bazaar Street and Temple](https://3dassets.dev/packs/indian-bazaar-street-and-temple) | CC0 assembled GLB and [individual asset manifest](https://3dassets.dev/api/v1/packs/indian-bazaar-street-and-temple). Shutters, balconies, stalls, a shrine, pots and wiring. The publisher discloses AI-generated geometry. Use as a fast layout study and evaluate individual pieces visually before putting them in a final shot. |
| [KayKit Restaurant Bits](https://kaylousberg.itch.io/restaurant-bits) | 140+ CC0 low-poly kitchen and food assets in the free tier. Use for back-room shelving, prep surfaces and generic food filler. |
| [Poly Haven](https://polyhaven.com/license) | CC0 textures, lighting and models. Examples for FOGLINE include [worn stone flooring](https://polyhaven.com/a/stone_floor), an [overcast sky HDRI](https://polyhaven.com/a/overcast_soil_puresky) and a [wooden lantern](https://polyhaven.com/a/wooden_lantern_01). Simplify the materials to fit the painterly look. |
| [Antique luggage carts](https://sketchfab.com/3d-models/antique-luggage-carts-type-a-141b8b0b1e43437a9ec53ca039af1bbc) and [Antique wall clock](https://sketchfab.com/3d-models/antique-wall-clock-174a3fc826414bfc9693d9b00f43fe57) | CC BY props for station dressing and reception blocking. Design an original clock face for the 6:40 close-up and an original timetable with legible clues. |
| [Quaternius Ultimate Animated Character Pack](https://quaternius.com/packs/ultimatedanimatedcharacter) | 50+ animated low-poly characters in FBX, OBJ and Blend. Commercial use is listed. Use selectively for crowd blocking and background extras, then unify outfits and colors. |
| [Quaternius animated animals](https://opengameart.org/content/animated-animales-low-poly) | CC0 pack with an animated dog plus other animals. Good starting point for Meher’s street dogs. |
| [Decompiled Studios free Roblox prop packs](https://devforum.roblox.com/t/free-23-themed-asset-packs-500-props/5005552) | Publisher links 23 themed free versions through Creator Store. Start with Horror, House Furniture, Roleplay Town and School. The publisher says the models were made without generative AI. Check individual rights before using outside Studio. |
| [Roblox Duvall Drive official demo](https://create.roblox.com/docs/resources/the-mystery-of-duvall-drive) · [House Props Pack](https://create.roblox.com/store/asset/10840642581/House-Props-Pack-Duvall-Drive) | Editable Studio horror demo and prop pack. Useful for studying how to dress a creepy interior and for Studio prototyping. |
| [Sonniss GDC 2026 Audio Bundle](https://gdc.sonniss.com/) · [License](https://sonniss.com/gdc-bundle-license/) | Free royalty-free sound effects for synchronization into finished videos and films. Raw effect redistribution is restricted. |
| [Darjeeling district railway reference](https://darjeeling.gov.in/importance/unesco-world-heritage/) · [DHR B-class photo archive](https://commons.wikimedia.org/wiki/Category:DHR_B_Class) | Use as reference for the real narrow-gauge proportions, fittings, signage and how the train sits in the landscape. Review individual photo terms if using any image directly. |

## GitHub and pipeline

- **[TMHSDigital / Free Game Dev Assets](https://github.com/TMHSDigital/Free-Game-Dev-Assets)** is the best discovery repo from this search. It indexes motion, models and more with dated license information. It has JSON/CSV, a CLI and an MCP server. Use it to find candidates, then read the linked publisher page.
- **[Rokoko’s Blender add-on](https://github.com/Rokoko/rokoko-studio-live-blender)** has a humanoid retargeting workflow. Map the bones and align rest poses before you transfer and bake the clip.
- **[Staticaliza’s Blender Animation Tools](https://github.com/Staticaliza/Staticaliza-Blender-Animation-Tools)** covers importing, rigging and exporting Roblox characters plus posing and camera utilities. Its README lists Blender 4.2–5.2 support and GPL-3.0-or-later for the extension.
- **[ArenaAnimator](https://github.com/CoverTheWeb/ArenaAnimator)** is a free MIT-licensed Studio editor with timeline tracks for rigs, props, cameras and audio. **[Roblox’s official Studio agent plugin](https://github.com/Roblox/roblox-studio-agent-plugin)** is a separate option for connecting an assistant to Studio.
- **[TheAstrayDev / Rig Motion Skill](https://github.com/TheAstrayDev/rig-motion-skill)** is a reference for Roblox R6 cinematics, staging, body mechanics, cameras and effects. The author lists no repository-wide license. Use it as a learning reference and check terms before copying or redistributing its files. Sam’s existing `money-skills` README identifies `make-motion2d/` as the workflow for 2D shot production.
- **[Blender Link & Append documentation](https://docs.blender.org/manual/en/4.5/files/linked_libraries/link_append.html)** covers reusing collections, objects and data from a central blend file. Store validated motion as named Actions and reusable environment pieces as collections. Save one stable asset ID, original download URL and license note per item so future prompts can name an existing asset in one line.

## Short-form references

- **TikTok.** [@larpniverse’s November 13 original](https://www.tiktok.com/@larpniverse/video/7707635922652630285) drove the “Huss Huss Huss” Roblox wave. The original TikTok did not load during research. The post and its premise were corroborated by [Know Your Meme](https://knowyourmeme.com/memes/huss-huss-huss-in-this-town-everybody-goes-out-partying-except-me). Study the way one readable action carries the hook.
- **Instagram.** [The Million-Step Town breakdown](https://refs.video/channels/craftee-films) documents a blocky-world story built around a visible counter. The direct creator profile was unavailable during the public check. [Sam’s earlier ZheronAki reference](https://www.instagram.com/reel/DgjiXwBAK3A/) is tagged Minecraft and is useful for blocky staging.
- **YouTube.** [There Are NO Secrets In This Town](https://www.youtube.com/watch?v=9fdatJUfNbY) was indexed at roughly 2.19 million views. Use it as a reference for the immediate premise and reveal timing. The view figure is a snapshot.
- **Pinterest.** [Darjeeling toy train and fog search](https://www.pinterest.com/search/pins/?q=darjeeling%20toy%20train%20fog) is for mood and framing. Signed-out access limited what could be inspected. The Wikimedia archive above has better identifiable railway references.

## Suggested first production test

1. Build a small shared library with the locomotive and track, a few forest prefabs, generic hotel furniture and the chai set. Match scale, palette and texture detail before building full locations.
2. Retarget **idle, walk, run, crouch, seated idle and wave** to one articulated blocky rig. Watch for foot sliding, broken hand contacts and altered limb silhouettes. Save approved motions as reusable Blender Actions.
3. Make a short, original proof shot around the **Hotel Paradiso reception clock hitting 6:40**. Confirm close-up legibility, warm practical light against cold fog, and a believable transition between stock movement and a custom reaction.
4. Reserve original modeling and animation for the leads, Hotel Paradiso’s recognizable facade and fourth floor, The Last Timetable, the hidden line, and FOGLINE’s creatures. Use individually credited CC BY assets where they help. Keep license versions and modifications with project credits.

Research verified listings, published terms and publicly available references. No packs, plugins, rigs or scenes were installed or import-tested during the research.
