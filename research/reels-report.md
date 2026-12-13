# FOGLINE reel study

Research report on the 14 Roblox reference reels, written 13 December 2026. The 81 frames it cites (named like `r04_t009.7s_...png`) are screenshots of other creators' reels, so they are not in this repo while it is public. Every frame is described in words below, which is enough to plan from. Station name note: this report proposed "Kohra Ghat"; the series canon is Dhundgarh (see `docs/fogline-brief.md`).

Timestamps are approximate (plus or minus 1 to 3 seconds), because the reels were watched as a signed-out viewer in a browser with no download. No reel's sound could be heard: everything said about music comes from Instagram's audio label or the caption, and is marked as such.

<!--HERO-->

## 1 The direction and what to build first

### 1.1 Why these reels look good and the earlier kit looked like a toy

The reels don't win on shapes. Most of their geometry is simple blocks, the same as any starter kit. They win on four things the earlier kit did not have:

1. **Light and air.** Every strong environment shot sits in heavy atmosphere: grey fog and rain on the bridge (reel 2), a night sky with volumetric cloud and red spotlights (reel 4), haze and a low sun flare on the highway (reel 7), an overcast sky over a wet concrete yard (related reel R1). The fog hides edges, adds depth layers and makes cheap geometry read as a place.
2. **Material and detail density.** Moss in stone cracks, iron lanterns, chain-link fence, catwalk ladders, hazard stripes, smoke plumes. Small props repeated in clusters, never one hero object on an empty ground.
3. **Characters with faces and layered clothes.** The fashion reels (1, 13, 14) sell entirely on big 2D anime faces, layered hair and stacked clothing. A blank or default avatar is used only as the "before" shot (reel 14 opens on two bare default avatars on purpose).
4. **Camera and edit.** A hook in the first second, a cut every 2.5 to 3 seconds, a push-in from face to full body, a flythrough establishing shot, a title card and an end card. The edit does as much work as the build.

So the plan below spends effort on atmosphere, materials, characters and camera first, and on new building shapes second.

### 1.2 The world: FOGLINE, a monsoon hill station above the clouds

One world with a clear identity: **a realistic, rain-soaked Indian hill town, built moody and grown-up, filled with small kawaii characters in layered winter clothes, filmed like an anime series teaser.**

- **The set is realistic and heavy.** Wet asphalt, moss-dark stone retaining walls, board-formed concrete, corrugated tin roofs in faded red, green and blue, deodar pines, iron lamp posts with warm sodium light, prayer flags and sagging cable bundles. Fog rolls in from a sea of cloud below the ridge. This takes the mood of reel 2 (ruined bridge in fog), the realism of reel 7 and related reel R1, and the night lighting of reel 4, and puts it somewhere none of them went.
- **The cast is small and soft.** Big heads, flat anime faces, layered hair, wide flared trousers over chunky boots, exactly the body language of reel 13 and reel 1. Their wardrobe is the hill town's: shawls, hand-knit sweaters, monkey caps, school blazers and knee socks, rain capes, a saree with a cardigan over it, gumboots. Related reel R4 proves regional traditional dress works on these bodies (Sundanese kebaya and batik, done in Roblox).
- **The contrast is the hook.** A toy-proportioned girl standing in a photoreal fog is the same joke reel 7 makes with "Roblox graphic is suck" over a photoreal bike meet. That contrast is what stops the scroll.
- **The film grammar is the teaser's.** Eyes opening in the dark, a slow establishing flythrough, a push-in to a face, a title card, an episode label, a coming-soon end card. Reel 12 (Black Bunny Studios, 35K likes) is a Roblox anime series doing exactly this.
- **A working name for the station is Kohra Ghat** (kohra means fog in Hindi). Swap it for the series' own place name if FOGLINE already has one.
- **The toy train is the spine.** A narrow-gauge steam train climbs the whole map, crossing the road and running past shopfronts, as real hill railways do. It joins every district, gives every scene a moving light source and a sound, and is the one hero vehicle worth the reel-7 level of detail.

### 1.3 Principles that carry over from the reels

1. **Fog is the depth system** (reel 2 at 8.8 s, reel 4 at 7 s). Three to five layers: sharp foreground, mid props, grey silhouettes, pale ridge, white cloud sea.
2. **Glow in the dark sells a night shot** (cyan runes in reel 2, green neon and red spotlights in reel 4). FOGLINE's version: sodium street lamps, lit train windows, a red signal lamp, a shop's warm doorway.
3. **Clusters, not singles.** Every reel-4 shot has 10 or more small props around the hero object. Every FOGLINE spot gets a prop cluster (benches, trunks, a chai kettle, crates, a dog).
4. **Face first, then the whole body** (reel 1 at 1.0 to 3.1 s, reel 13 at 3.6 to 6.5 s). The character's eyes are the hook.
5. **One flythrough per location** (reel 4 at 0 to 10 s): gate, tunnel, rooftop, top-down, interior. A scripted camera path does this.
6. **Cut every 2.5 to 3 seconds** in a 12 to 28 second piece, and land the title around 60 percent of the way through (reel 12 at about 8 to 9 s of 14).
7. **Text on screen is designed** (serif codes and a diamond rule in reel 8, thin serif labels in reel 11, RGB-glitch serif title in reel 12). Plain white bold text reads as amateur next to them.
8. **The before and after** (reel 14 bare avatars to styled couple). Useful for character reveal posts.
9. **Reused UGC can be staged** (reel 11: back accessories posed by animation so they look held). Useful for umbrellas and lanterns without new tools code.

### 1.4 The first 10 assets to build, in dependency order

| # | Asset | Why it comes here | Where it is built | Effort |
|---|---|---|---|---|
| 1 | **Scale and lighting test place**: 2-stud grid, two stand-in kawaii avatars, a door frame, a step, Future lighting, Atmosphere, ColorCorrection, Bloom presets for dawn fog and night rain | Every later piece is sized and lit against this. It also proves the fog look on day one | Roblox Studio (built-in MCP with Claude) | Small |
| 2 | **Material library**: eight MaterialVariants (wet asphalt, mossy stone, whitewashed plaster, dark timber, board-formed concrete, three painted tin colours on one corrugated base, rusted iron) | Walls, roofs, roads and props all reuse them, so the look stays consistent | Studio MaterialVariant, textures painted or generated, checked in the test place | Medium |
| 3 | **Ridge terrain and stone retaining wall module** | The station platform and road sit on it | Studio Terrain plus a modular wall part set | Medium |
| 4 | **Track module set**: 16-stud straight, 22.5-degree curve, buffer stop, level crossing, all on a 4-stud gauge | The station, the road and the train depend on it | Studio parts, then a Blender rail profile mesh if the parts look thin | Medium |
| 5 | **Platform module**: coping edge with a painted line, stone paving, ramp end | The vertical slice stands here | Studio | Small |
| 6 | **Building wall and roof kit**: 8 by 12 stud plaster and timber walls, door, window, corrugated tin roof, carved wooden valance trim; assembled into the station building | The same kit later builds the hotel and the bazaar | Studio for walls, Blender for the corrugated roof and valance trim | Medium |
| 7 | **Street furniture**: sodium lamp post with a real light, iron and timber bench, yellow station name board, dustbin, railing | Light sources and the prop clusters that make spots feel lived in | Studio, SurfaceGui text on boards | Small |
| 8 | **Toy train**: original narrow-gauge steam locomotive and one coach, with headlamp, lit windows and steam vents | The hero moving object; needs the reel-7 level of detail to read as real | Blender with PBR textures, imported with SurfaceAppearance | Large |
| 9 | **First character**: base body, eight-expression face decal set, one layered hairstyle, one hill-town outfit (shawl, sweater, wide trousers, boots, monkey cap) | Tests whether the kawaii-in-realism contrast works | Blender (body, hair, layered clothing with cages), painted face textures, Studio Avatar Setup | Large |
| 10 | **Atmosphere and camera pack**: rolling fog layer, train steam, drizzle, breath vapour, lamp light shafts, and a cutscene camera script that plays a shot list | Turns the slice into a filmable 15 to 30 second scene | Studio particles and Luau | Medium |

The second character (a boy, for the platform scene) follows asset 9 using the same body and kit.

### 1.5 How we build it

- **Roblox Studio with its built-in MCP server, driven by Claude.** Roblox ships an MCP server inside Studio that Claude Code and Claude Desktop connect to directly. It can write and run Luau, insert assets, generate meshes, materials, avatars and short animations, playtest, move the character and take screenshots or video. Saving never publishes. Reels 2 and 4 (Ropilot, "Made with Ropilot Opus 5.5") and reels 6 and 10 ("Claude + ForgeGUI MCP") show the same kind of AI-in-Studio building already producing the looks in this study.
- **Blender for the few things that must look real or soft**: the train, roof corrugation and trims, pines, the hotel's carved front, and every character part (body, hair, layered clothing, which need cages and attachments for Roblox's avatar system).
- **An editor outside Roblox for the teasers**: titles, glitch, bloom and grading were added after capture in reel 12 (inferred from the look), and reel 13 carries an Alight Motion watermark.
- **Nothing from the catalog is copied.** The fashion reels' clothes are avatar items owned by their creators; they show the style to design toward, not files to reuse.

### 1.6 Gaps to know about

1. **Reel 5 could not be watched.** Instagram shows it only to signed-in adults (an age limit set by its account). A web search found no public copy. It is left out of every finding below.
2. **No sound.** Music findings are audio labels and captions only.
3. **Frames are small.** They are screenshots of a phone-sized player, about 342 by 606 pixels, so fine texture detail is not readable.
4. **Walking was barely shown.** Only reel 2 shows a character moving on foot for long, and it is the default blocky run. The walk cycle in section 4 is a proposal, not something observed.
5. **Few exact asset sources.** Creators credit brands on screen (KALCER STYLE, KALCER CLUB, EX ACCESSORIES, Urban Shift) and name tools (Ropilot, ForgeGUI, Alight Motion), but no reel shows a Creator Store asset ID. Section 6 labels each source as credited, possible custom or unidentified.
6. **No reel shows Indian hill-town architecture.** The reels give the mood, lighting, detail density and characters. Station, hotel, bazaar and train designs have to be original, drawn from photos of real hill towns.

## 2 Reference board

<!--BOARD-->

Frame files, by reel (the number after `t` is the approximate second; a negative number is the cover image shown before play):

- Reel 1: face close-ups at 1.0 and 1.8 s, full body at 3.1 s, then outfits at 5.9, 8.5, 11.3, 14.1 s, end card at 16.7 s.
- Reel 2: cover, bridge and towers at 3.2 s, rune pillar at 5.9 s, balcony over the fog sea at 8.8 s, wide end at 11.7 s.
- Reel 3: title, glitch card at 3.4 s, code cards and turntable at 6.1 to 17.6 s.
- Reel 4: ten frames from the station gate at 0.4 s to the end establishing shot at 28 s.
- Reel 6: eight frames of the dash, crater, shockwave, shard burst and ending.
- Reel 7: the night cafe hook (saved as t027.4 because it was captured on the loop), bike lineups at 6.6 and 10.7 s, showroom at 13.5 s, highway at 16.3 and 19.2 s.
- Reel 8: five outfit cards.
- Reel 9: title, promo card, turntable and two code cards.
- Reel 10: four frames of the charge, vortex, orb and second cast.
- Reel 11: hook (saved as t019.8, captured on the loop) and five labelled shots.
- Reel 12: cover, eyes, ascension, code tunnel, glitch title, clean title (captured on replay, so saved as t033.6, really about 9.5 s), end card.
- Reel 13: cover, group with inset, two eye close-ups, final group, and a sharper crop of four girls used for body measurements.
- Reel 14: cover, bare couple hook, credits card, two styled couples.
- Related: one cover each for R1 to R6.

## 3 Shot audit, reel by reel

Each reel lists what the caption and labels say, kept apart from what was seen on screen. "Inferred" marks a production guess.

### Reel 1, kawaii outfit codes

- **Link and creator:** instagram.com/reel/Dda2TKLNTxR, robloxoutfit.id (24K followers). Posted 18 September 2026. About 18 s. Audio label "Original audio". 6.2K likes.
- **Caption says:** "One avatar, endless possibilities", credits EX Accessories. Comments ask for the face and body IDs.
- **Seen:**
  - 0 to 1.8 s: extreme close-up of a girl's face, green beanie, slow push-in (the hook).
  - 3.1 s: cut to full body, hands-on-hips pose, outfit code E43D67 in white text with a pink outline, floating catalog item cards above her head.
  - 5.9 s: second outfit, grey pigtails with a black bow, code E43D85.
  - 8.5 to 11.3 s: third outfit, close-up then full body, long white hair and a washed grey jacket, code E43D79, a label wipe transition.
  - 14.1 s: fourth outfit, pink beret with a star and overalls, code E43D98.
  - 16.7 s: end card, "ALL OUTFIT IN KALCER STYLE by ExSaudia" and "EX ACCESSORIES by ExSau".
  - Setting: grey tiled baseplate, pale sky, flat even light. Nothing else in frame.
- **The look came from:** layered clothing and accessories on an R15 body, 2D face decals, and the edit (push-ins, text, item cards). Almost no environment.
- **For FOGLINE:** the face-to-body reveal for each character; the item card idea for character posts.

### Reel 2, ruined bridge in fog (Ropilot)

- **Link and creator:** instagram.com/reel/DfN_-sNjora, ropilotai (4K followers). About 11 s. Audio label "9lives - khaos emerald". 671 likes.
- **Caption says:** "EVERYTHING You See Here Was Made With Ropilot in Roblox?!" Overlay: "Ropilot Opus 5.5 Building + Animation Showcase". The Studio window and its Plugins tab are visible, so this is a capture inside Studio.
- **Seen:**
  - 0 to 3 s: a blocky R6 avatar (black hoodie, cap) runs onto a ruined stone bridge; tall gothic spire towers and a broken arch with a hanging lantern behind.
  - 5.9 s: a stone pillar with cyan glowing runes; broken floor slabs; grass tufts in the cracks.
  - 8.8 s: a balcony with a stone balustrade and black iron lanterns, looking over a grey sea with monolith rocks fading into fog.
  - 11.7 s: wide shot back along the bridge.
  - Throughout: rain streaks, heavy grey fog, mossy dark ground, one continuous third-person chase camera slightly above the character.
- **The look came from:** Studio parts with stone materials, Atmosphere fog, rain particles, Neon runes, a few lantern meshes (inferred). One take, no cuts.
- **For FOGLINE:** the Mist Bridge district and the whole fog recipe. The closest mood match in the set.

### Reel 3, military ghost outfits

- **Link and creator:** instagram.com/reel/DaQ-E6MO9y-, redouane_barber_shop_821 (428 followers). About 20 s. "Original audio". 227 likes.
- **Caption says:** "#Roblox outfit ideas". Title "OUTFIT IDEAS (MILITARY GHOST)".
- **Seen:**
  - 0.4 s: title in white bold with red.
  - 3.4 s: "ALL CLOTHES IN" card with a red glow and a glitch flash.
  - 6.1 to 9.0 s: code AB34E4, an all-black tactical R6 avatar (helmet, goggles, headset, plate carrier, black camouflage, skull face cover), slow turntable from front to back.
  - 14.5 to 17.6 s: code AB34FF, same treatment. Fade to black at about 17 s.
  - Setting: seamless grey studio backdrop with a top light and vignette, star glints.
- **The look came from:** classic shirt and pants textures plus accessories, a lit backdrop, the turntable and glitch edits.
- **For FOGLINE:** the turntable is the cheapest way to show a character's back, which most reels never show.

### Reel 4, Meridian nuclear station egg hatch (Ropilot)

- **Link and creator:** instagram.com/reel/Dgg1p0MwOiT, ropilotai. About 28 s. Audio label "fixupboy - tesla (slowed electro mix)". 1,723 likes, 42 comments.
- **Caption says:** "Nuclear Egg Hatching system made in Roblox?!" Overlay: "Rare Egg System / Animations + VFX / Made with Ropilot Opus 5.5". A 16:9 Studio capture sits in the middle of the vertical frame, with a blurred copy above and below.
- **Seen:**
  - 0.4 s: night establishing shot of the gate, a sign reading "MERIDIAN NUCLEAR STATION", red and white boom barriers, a guard booth with an amber beacon, cooling towers with a radiation sign and green neon, striped smokestacks with smoke, chain-link fence, catwalk ladders.
  - 4.1 s: camera flies through a tunnel of steel trusses lit red over the road, with smoke and sparks.
  - 7.0 s: camera rises over a cooling tower rim into a starfield with volumetric cloud.
  - 9.7 s: top-down view of a yellow and black reactor dome among flat-roofed blocks.
  - 12.8 s: inside the reactor chamber, hazard stripes, green neon tubes, tesla coils, a chrome sphere, red catwalk rings, red spotlights.
  - 15.7 s: egg reveal, a dark egg with glowing green hexagonal cracks and a radiation sign, orbiting light ribbons.
  - 18.5 s: hatch effect, lightning, rings, yellow cubes.
  - 22.4 s: a cooling tower explodes, green and orange fireball, cube debris.
  - 25.2 s: rarity card "MYTHIC / NUCLEAR EGG / 1 in 2,499,614".
  - 28.0 s: back to the establishing shot.
  - Cuts every 3 s or so on a smooth camera path.
- **The look came from:** Studio parts and Neon, many small props, particles, lights, a scripted camera path (inferred: CFrame tweens), and a fast edit.
- **For FOGLINE:** the flythrough grammar for every district, and proof that night plus coloured light plus props makes simple geometry look rich.

### Reel 5

- **Link:** instagram.com/reel/DgdvFCMyn3_. **Could not be inspected.** The embed says it may be broken or removed, and the reel page says people under 13 can't see it and the account has set limits. It needs a signed-in adult account. A web search found no repost. Creator unknown.

### Reel 6, Projection Sorcery V2 (Claude + ForgeGUI MCP)

- **Link and creator:** instagram.com/reel/DgpjeE-yM0h, itsthatdevagain (6K followers). About 27 s. Audio label "Gwen Stefani - Bubble Pop Electric (feat. Johnny Vulture)". 12,859 likes, 250 comments.
- **Caption says:** "this is so sick than the first one that i made". Overlay: "Projection Sorcery V2 In Roblox Studio (Watch till the end) / Claude Opus 5.5 + ForgeGUI MCP".
- **Seen:**
  - 3.8 to 7.1 s: on the default grey baseplate, an R6 player (black tee, ripped jeans, emo fringe) dashes with white see-through afterimages and speed lines.
  - 10.0 to 12.6 s: grab and slam, the ground cracks into rock slabs.
  - 15.4 s: white shockwave rings.
  - 18.0 s: a burst of glass-shard triangles; the picture turns desaturated purple-grey for the ultimate.
  - 21.2 to 27.4 s: aftermath stance, then a zoomed crop with the victim floating flat above (a joke ending, inferred).
- **The look came from:** scripted VFX: cloned afterimages, ParticleEmitters, mesh debris, ColorCorrection changes (inferred). The environment is the bare default.
- **For FOGLINE:** the colour-grade shift for a supernatural or memory moment; the afterimage trick for a fast run.

### Reel 7, superbike meet and highway ride

- **Link and creator:** instagram.com/reel/DXxPOGbv67d, _theduxz_ (game: Project Vanz Alpha Racing, from their other posts). Posted 30 April 2026. About 23 s, landscape 16:9. 24,345 likes, 158 comments.
- **Caption says:** "Thanks u guys for joining in my video..." (cut off).
- **Seen:**
  - Opening (captured on the loop): a night bike meet at "FRENCH'S CAFE", riders, a black shopfront with a warm interior, trees, and the caption "Roblox graphic is suck" laid over a photoreal image.
  - 6.6 to 10.7 s: superbikes lined up in a car park that look like real BMW, Kawasaki and Ducati models; wooden railing, cafe tables.
  - 13.5 s: a red superbike in a glass showroom with a wood floor and window light.
  - 16.3 to 19.2 s: third-person ride on a highway, a game HUD (cash, "+0.7 Miles +$267 Cash", launch control, speedometer from 140 to 253 km/h, engine temperature), palms, a glass tower, sun flare and haze.
- **The look came from:** Future lighting, PBR surfaces on high-detail imported meshes (inferred), real-world scale, a strong HUD. Riders are R15 in full leathers.
- **For FOGLINE:** the detail bar for the toy train and the jeep taxi, and the irony hook. The brand look-alikes are a warning: FOGLINE vehicles must be original designs.

### Reel 8, R6 web core outfit cards (Maison Apparel)

- **Link and creator:** instagram.com/reel/DXhkCyGEWP7, joinmaisonapparel (Maison Apparel, 6K followers). Posted 24 April 2026. About 15 s. Audio label "LONOWN, riserayss - worry (ultra slowed)". 306 likes.
- **Caption says:** "R6 web core outfit ideas", Roblox fashion hashtags.
- **Seen:** still renders, a hard cut about every 2.7 s. Each card: one blocky R6 avatar in three-quarter view on a dark glossy floor under a soft top light, an all-caps serif code, a thin divider with diamond ends, and a price.
  - Cover: B7B01E, R$1.1K, dark grey with wings and spikes.
  - 3.2 s: B6FB82, R$745, ribcage shirt, bat-wing ears on an emo fringe, chains, skulls on the floor, a skeleton arm.
  - 6.8 s: B62280, R$755, black and gold baroque crown halo, gold cape, holds a book.
  - 9.6 s: B6831F, R$707, crimson hood and scarf, demon wings, silver lace armour, holds a dagger.
  - 12.2 s: B87C86, R$800, black and white skull and thorn halo, fanned scythe blades, bone print.
- **The look came from:** the render (inferred: rendered outside Roblox, area light and glossy floor) and the typography. The clothes are classic textures plus stacked back and head accessories.
- **For FOGLINE:** the character card design (serif name, thin rule) for cast introductions.

### Reel 9, male outfit ideas (Urban Shift)

- **Link and creator:** instagram.com/reel/DMsY3iogBrD, urban.shift (Urban Shift, 20K followers). About 14 s. "Original audio". 14,793 likes, 141 comments.
- **Caption says:** "Which one is your favorite outfit?" with codes 728BAB, 72D100, 728C41, 72D0B8, 728CF9, and Catalog Avatar Creator hashtags.
- **Seen:**
  - 0 s: title "MALE OUTFIT IDEAS (NO HEADLESS)" in white with a black stroke and glow; an R6 emo avatar, chain fringe hair, glowing white slit eyes, spiked choker.
  - 2.8 s: promo card, "GROUP: Urban Shift / Selling cheap quality clothes" and "GAME: Catalog Avatar Creator".
  - 5.6 s: slow turntable, side profile, distressed camouflage jacket, beanie.
  - 8.1 s: code 728C41, messy grey hair, a text-print shirt, fur collar.
  - 11.0 s: code 72D0B8, camouflage cap, smile face, baggy cargo trousers with chains.
  - Setting: dark navy studio, one cool rim light, mirror floor, heavy vignette.
- **The look came from:** a reflective floor and rim light in Studio (inferred), slow orbit camera, the self-promotion card.
- **For FOGLINE:** boys' outfits and the dark showcase stage for character turnarounds.

### Reel 10, Thunder Wrath VFX (Claude + ForgeGUI MCP)

- **Link and creator:** instagram.com/reel/DghWcLJqMkv, zemblo7 (43 followers). About 10 s. "Original audio". 59 likes.
- **Caption says:** "#roblox #robloxdev". Overlay: "Made Thunder Wrath VFX in Roblox! (claude + forgegui mcp)".
- **Seen:** on a dark baseplate, low wide camera. 0 s a blue spark charges at a crouched R6's hand; 2.8 s a large spiral tunnel of electric-blue crescent slashes and lightning; 5.6 s it collapses into a glowing orb; 8.1 s a second cast.
- **The look came from:** swirl meshes with blue gradient textures, sparks and smoke particles, light flashes (inferred).
- **For FOGLINE:** proof that a solo creator with Claude can make convincing effects quickly; the same method makes steam and rain.

### Reel 11, back accessories held as weapons (Zr4)

- **Link and creator:** instagram.com/reel/DgnWrd3B5T-, zr4el_43 (7K followers). Posted about 7 December 2026. About 20 s. Audio label "DJ ZUP RAIii - repeat (Speed up)". 10,201 likes.
- **Caption says:** "Codes will be in the poll!!!"
- **Seen:**
  - Opening (captured on the loop): a white blank R6 on the default baseplate, serif caption "Back Accesories weapons are now holdable?", holding a black and red jagged blade.
  - 3.9 to 7.2 s: label "Stand", a dark grey void, a white R6 with a ring halo, red blades, a staff topped with a pixel-block cube.
  - 10.2 s: label "Small Preview", a phone screen recording of a mobile 3D animation app with a clip timeline.
  - 12.8 s: label "Initial concept", a rusty scythe.
  - 15.4 s: label "Compatibility test", the app's toolbar (Models, Sky, Camera, Light, Media, Text). The app could not be identified.
- **The look came from:** back-slot accessories positioned by animation so they sit in the hand; thin elegant serif labels against blocky avatars; edited on a phone.
- **For FOGLINE:** umbrellas, lanterns and school bags can be accessories posed into the hand.

### Reel 12, System Error: Reincarnation Failed teaser (Black Bunny Studios)

- **Link and creator:** instagram.com/reel/Dg3_PwZIE4D, blackbunnystudioss (Black Bunny Studios, 37K followers). About 14 s. "Original audio". 35,161 likes, 182 comments.
- **Caption says:** "SYSTEM ERROR: REINCARNATION FAILED Episode 1 | Official Teaser | Black Bunny Studios".
- **Seen:**
  - Cover: a split face, left half silver hair and an amber eye with a flame, right half black hair and a blue eye; a red "TEASER" tag; red neon glitch title.
  - 0.8 s: two eyes glowing in darkness, slow fade-up (the hook).
  - 3.5 s: a character in orange rises inside a golden energy sphere, blue-white shards burst out, a glowing chain drags below.
  - 6.8 s: side-on flight into a black-hole tunnel made of rings of golden code text.
  - 9.4 s: RGB-split glitch title in serif capitals.
  - About 9.5 s: clean title with "Episode 1: The Glitch", a thin line and embers.
  - 12.2 s: end card, "COMING SOON / FULL EPISODE ON YOUTUBE", red bunny logo, socials, gold code rain behind.
- **The look came from:** heavy work after capture (bloom, glow, compositing, titles; inferred), anime face decals, layered anime hair.
- **For FOGLINE:** the closest reference for the series itself. Use its structure for every episode teaser.

### Reel 13, eye trend (Kisa)

- **Link and creator:** instagram.com/reel/DgFlx9-pnLz, pastelsfavor (Kisa, 8K followers). Posted 23 November 2026. About 12 s. "Original audio". 34,503 likes, 295 comments.
- **Caption says:** "Eye Trend Animation in our version", tags the friends in the squad, credits the original animation's creator and an inspiration account, Catalog Avatar Creator hashtag. Indonesian.
- **Seen:**
  - 0 s: a small inset at the top shows the original hand-drawn eye clip (with an Alight Motion watermark and a TikTok logo) over a group of eight or nine avatars posed on a wooden pier, tropical sea, palms, bright sky; a cat plush with headphones, music notes and sparkle stickers.
  - 3.6 s: extreme close-up of a boy's eye: messy black hair, red iris with a highlight, sharp liner, a fang smirk.
  - 6.5 s: extreme close-up of a girl's eye: lilac hair with bows and clips, glossy blue anime eye, lower lashes, blush, a tiny "o" mouth.
  - 9.7 s: back to the group pose. Boys in the back row sit and lean.
- **The look came from:** catalog avatars, a hangout map, posing animations, and a phone edit synced to the beat.
- **For FOGLINE:** the best character reference in the set (section 4) and the lookout gathering shot.

### Reel 14, couple fits (EX Accessories)

- **Link and creator:** instagram.com/reel/DeY7Fe6zfbX, ex.xaviera (2K followers). About 12 s. "Original audio". 19,152 likes, 101 comments.
- **Caption says:** "Your sign to upgrade your matching Roblox fits... These couple combos with EX Accessories..."
- **Seen:**
  - 0 s: two bare default-skin avatars on snow under a blue sky with falling snow; a boy with a goofy grin, a girl kneeling with a hand to her cheek; bouncing sticker letters and a heart.
  - 3.0 s: credits card over a blurred background, "ALL OUTFIT IN KALCER CLUB by ExSaudia" (with a verified badge) and "BEST ACCESSORIES EX ACCESSORIES by ExSau".
  - 6.4 s: couple one in black zip hoodies with white gothic letters; floating item cards ("Dark Varsity Lo...", "Black Y2K Graphic Pants", "Noir Crest Zip U...", "Grey Ripped Shorts Denim") at R$5 to R$7 each.
  - 9.3 s: couple two, codes EC5D41 and EC5D3C, red bucket hats printed "EX", red "UNBOUND" sweaters, white wide trousers.
  - Loops to the bare couple at about 12 s.
- **The look came from:** the before and after edit, couple poses, item cards.
- **For FOGLINE:** the two-character staging (arm around, lean) for the platform scene.

## 4 Character study and the FOGLINE cast

Main sources: reel 13 at 24.9 s (sharpest crop of four girls), reel 13 eye close-ups, reel 1 close-ups, reel 14 couples, reel 12 cover.

### 4.1 Body structure of the girls

Measured roughly from the reel 13 crop. These are proportions to aim for, not exact numbers.

1. **Head is huge.** Head plus hair runs from about 27 to 30 percent of standing height. The head shape is smooth and rounded, not the classic cylinder.
2. **Torso is short and slim**, narrow at the waist, about 20 percent of height. Crop tops show a band of midriff.
3. **Legs are long rectangular blocks**, about 45 percent of height, almost always hidden by wide flared trousers or skirt-over-trouser layers that reach the floor.
4. **Hands are big white rounded mitts**, oversized for the arms. Arms are plain blocks.
5. **Skin is very pale**, close to white, which lets the coloured hair and clothes carry the picture.
6. **Feet are hidden** under trouser flares or inside chunky boots and platform shoes.

### 4.2 Faces and expressions

1. Faces are **flat 2D decals** on the rounded head, not 3D features.
2. **Eyes are the face**: large, set low and wide, tall oval irises with two white highlights (one big, one small), a thick upper lash line, a small lower lash flick, often a coloured gradient iris (blue, red, green, lilac).
3. **Blush** ovals under the eyes on almost every girl.
4. **Mouth is tiny**: a small "o", a cat "w", a flat line or a fang smirk (boys).
5. **Eyebrows** are thin and mostly hidden under bangs.
6. No reel shows lip sync or a face changing expression on its own (inferred: static decals, changed per shot if at all).

**Decision for FOGLINE:** each character gets a painted set of eight face decals (neutral, smile, blink, surprised, sad, angry, smirk, talking) swapped by script, matching the reels' flat style. A dynamic head with facial rigging (FACS) is held back for later, because it is a large Blender job and the reels show the flat style is what people respond to.

### 4.3 Hair

1. Built from **layers**: blunt or wispy bangs, side locks framing the face, a long back piece (straight or wavy), and add-ons (pigtails, buns, half-up).
2. **Two-tone streaks** are common (black with neon green, red with darker roots, white with grey).
3. **Clips, bows and hats** sit on top: cat-ear beanie, eye-print beanie, berets, X clips.
4. Boys: messy fringe over the eyes, silver or black, sometimes with sunglasses pushed up.

**For FOGLINE:** a small set of hair modules (three bangs, three backs, two add-ons) that combine into many characters, all modelled in Blender as accessories.

### 4.4 Clothes and outerwear

1. **Layering is the whole style**: a top, a mesh or striped undershirt, a jacket or scarf, a skirt over wide trousers, leg warmers, boots. Each layer is a separate 3D item fitted to the body (Roblox layered clothing).
2. **Silhouette**: small on top, wide at the bottom. Wide flared trousers are almost universal.
3. **Accessories**: chains, chokers, wristbands, bags, plush toys clipped on.
4. **Cheap variety** comes from classic 2D shirt and trouser textures (R$5 to R$7 items on the reel 14 cards).
5. **Regional dress works**: related reel R4 dresses five girls in Sundanese kebaya and batik, with flower hair buns.

**FOGLINE wardrobe (original designs):**

| Piece | Who wears it | Notes |
|---|---|---|
| Wool shawl wrapped over one shoulder | Heroine, older townsfolk | Layered item; pattern texture swap gives variety |
| Hand-knit sweater with a diamond pattern | Everyone in the cold scenes | Chunky knit texture, slightly oversized |
| Monkey cap (knitted balaclava rolled up) | Heroine in the slice, shopkeepers | The single most recognisable hill-town item |
| School blazer, tie, pleated skirt or trousers, knee socks | Students | Hill boarding school uniform, maroon or bottle green |
| Rain cape with hood | Porters, kids | Translucent plastic look |
| Saree with a cardigan over it | Women in the bazaar | Very true to hill towns; fits the layered look |
| Long woollen tunic (pheran-like) | Winter scenes | Wide silhouette that suits the body |
| Gumboots and chunky boots | Everyone | Hides the feet, keeps the reel silhouette |
| Muffler scarf | Boys | Long ends that can carry a little wind motion |

### 4.5 Poses, walking and body language

1. **Seen:** hands on hips (reel 1), peace sign near the face, head tilt, knees turned in (reel 13 girls), boys sitting and leaning in the back row (reel 13), arm around the partner and a lean (reel 14), kneeling with a hand to the cheek (reel 14 opening), a "Float" pose (related R3), dance emotes "Dali bounce" (R1) and "Sinden" (R4).
2. **Walking:** only reel 2 shows a long run, and it is the default blocky run. No reel shows a styled walk.
3. **Proposal for FOGLINE:** a custom walk with a short stride, a small bounce at each step, arms swinging close to the body and the head leading slightly; a slower "cold" variant with arms hugged in under the shawl. Smooth timing, no springy overshoot.

### 4.6 The first two characters

1. **Heroine:** pale, long dark hair with blunt bangs and a single green streak, monkey cap rolled up, maroon shawl over a cream diamond sweater, wide charcoal trousers, black gumboots, a small canvas bag. Eyes dark brown with two highlights, blush. Default expression: calm, a little tired.
2. **Boy who arrives on the train:** silver messy fringe, amber eyes, a fang smirk, bottle-green school blazer under a black muffler, wide grey trousers, chunky boots, a suitcase.

## 5 Music and sound

What Instagram's audio labels say:

| Reel | Audio label |
|---|---|
| 1, 3, 9, 10, 12, 13, 14 | Original audio (track not named) |
| 2 | 9lives - khaos emerald |
| 4 | fixupboy - tesla (slowed electro mix) |
| 6 | Gwen Stefani - Bubble Pop Electric (feat. Johnny Vulture) |
| 8 | LONOWN, riserayss - worry (ultra slowed) |
| 11 | DJ ZUP RAIii - repeat (Speed up) |
| 7 | label not captured |

Patterns (from the labels, inferred): fashion and mood pieces lean on "slowed" or "ultra slowed" edits; fast action and accessory edits lean on "sped up" edits; reel 13's close-ups are cut to the beat; reel 12 uses its own audio for a series teaser.

**For FOGLINE:** licensed tracks can't be reused in the game. Plan an original sound world: rain on tin, wind through pines, a distant steam whistle, the train's chuff, a temple bell far off, bazaar murmur, and a slow theme on bansuri flute with soft tabla and a lo-fi pad. For social posts, a slowed version of the theme follows the trend.

## 6 Related reels and asset tracing

### 6.1 Six related reels

| # | Link | Creator | What it adds |
|---|---|---|---|
| R1 | instagram.com/reel/Dg2zVaWpygC | pastelsfavor | Kawaii girls dancing in a realistic hangout map ("AMBYAR ROBLOX"): board-formed concrete wall, black A-frame chapel, pines, overcast sky, street lamp. The exact contrast FOGLINE wants |
| R2 | instagram.com/reel/DgvLIV0BAof | joinmaisonapparel | Magazine-cover layout ("MAISON / BEAUTY IN SILENCE"), outfit ID DR493 at 674 R$, made in the Catalog Dressing Room game. An editorial card style |
| R3 | instagram.com/reel/DgnW1T0h-w6 | zr4el_43 | The same holdable back-accessory trick with a dragon chain scythe and a Float pose; 26,429 likes, so the trend is proven |
| R4 | instagram.com/reel/DgxuLknJckJ | pastelsfavor | Five girls in Sundanese kebaya and batik with flower buns and script name captions. The template for Indian regional dress |
| R5 | instagram.com/reel/DgXmbp0STbe | zr4el_43 | Anime-reference tentacle accessory turntable with an in-game inset. Shows the turntable format, and an anime copyright risk to avoid |
| R6 | instagram.com/reel/Dgid9FeK0kd | joinmaisonapparel | Bold grotesk "DR460" with monochrome glitch streaks. A second card style next to reel 8's serif |

### 6.2 Where the standout looks came from

| Standout | Evidence | Creator or source | IDs, price, terms | How the look was made |
|---|---|---|---|---|
| Kawaii outfits, reel 1 | Credited on the end card | KALCER STYLE by ExSaudia; EX ACCESSORIES by ExSau | Outfit codes E43D67, E43D85, E43D79, E43D98 (game outfit codes, inferred Catalog Avatar Creator); no asset IDs shown; avatar items, wearable only | Layered clothing, accessories, 2D faces; edit overlays |
| Couple fits, reel 14 | Credited on the card, verified badge shown | KALCER CLUB by ExSaudia; EX ACCESSORIES by ExSau | Codes EC5D41, EC5D3C; item cards show R$5 to R$7; no asset IDs | Same, plus before and after edit |
| Web core outfits, reel 8 | Codes and prices on cards; R2 names Catalog Dressing Room | Maison Apparel | B7B01E R$1.1K, B6FB82 R$745, B62280 R$755, B6831F R$707, B87C86 R$800 (outfit totals, inferred) | Classic textures plus stacked accessories; render and type (render outside Roblox, inferred) |
| Male outfits, reel 9 | Promo card and caption | Urban Shift group; Catalog Avatar Creator game | Codes 728BAB, 72D100, 728C41, 72D0B8, 728CF9 | Studio-style stage, reflective floor, rim light (inferred) |
| Military outfits, reel 3 | Codes only | Unidentified | AB34E4, AB34FF | Classic textures and accessories |
| Bridge and nuclear station, reels 2 and 4 | Caption and overlay claim Ropilot built them | Possible custom, AI-built in Studio | No asset IDs; Ropilot offers a free start and credits (per its site) | Studio parts, materials, Neon, Atmosphere, particles, scripted camera (inferred) |
| Combat and thunder effects, reels 6 and 10 | Overlays credit Claude and ForgeGUI MCP | Possible custom | None | Scripted particles, cloned afterimages, colour correction (inferred) |
| Superbikes, reel 7 | None | Unidentified; real brand look-alikes | None | Imported high-detail meshes with PBR (inferred). Trademark risk |
| Holdable back accessories, reel 11 and R3 | Caption says codes in a poll | Possible custom UGC by the creator | Not shown | Accessories posed by animation |
| Series teaser, reel 12 | Caption | Black Bunny Studios, custom | None | Heavy compositing after capture (inferred) |
| Eye trend edit, reel 13 | Alight Motion watermark; caption credits the original animation | Kisa and squad; original by another creator | None | Catalog avatars, a hangout map, a phone edit |
| Hangout map, R1 and R4 | Location tag in the caption | A Roblox experience called AMBYAR ROBLOX; creator unidentified | None | Realistic materials and props under overcast lighting |

Two further precedents found while tracing: **Twilight Daycare: The Show**, described by its makers as the first animated series produced inside Roblox, and **Epic Rails of India** by the Roblox group Bharatiya Studio (about 14,000 members), an Indian railway game. Neither is a reel; both show the audience and the format exist.

## 7 Asset catalog

Priority: P1 needed for the vertical slice, P2 for the first full district, P3 later. Effort: S a few hours, M a day or two, L several days.

| ID | Asset | Reference | Where it fits | Build or source | Workflow | Priority | Effort |
|---|---|---|---|---|---|---|---|
| E1 | Hill terrain and switchback road | R1 wet asphalt; reel 7 highway | Whole map | Build | Studio Terrain sculpt, road as mesh strips | P1 | L |
| E2 | Stone retaining wall module | Reel 2 mossy stone, 3 to 12 s | Station ridge, road, bridge | Build | Studio parts with MaterialVariant | P1 | S |
| E3 | Road parapet with painted stripes, milestone stone | Original | Road | Build | Studio | P2 | S |
| E4 | Board-formed concrete wall | R1 | Lookout, chapel | Build | Studio with texture | P2 | S |
| E5 | Stone arch bridge over the gorge | Reel 2, 3 to 12 s | Mist Bridge | Build | Blender arch module, assembled in Studio | P2 | L |
| E6 | Cloud sea and rolling fog layer | Reel 2 at 8.8 s; reel 4 at 7 s | Gorge, map edges | Build | Atmosphere plus layered cloud planes and particles | P1 | M |
| A1 | Wall module family, 8 by 12 studs | Reel 4 blocks; reel 7 cafe front | Station, hotel, bazaar | Build | Studio parts packaged as models | P1 | M |
| A2 | Corrugated tin roof module, three colours | Original | Every roof | Build | Blender corrugation, Studio colour swap | P1 | M |
| A3 | Station building | Reel 4 gate as staging analog | Station Ridge | Build | Assembled from A1, A2, Blender trim | P1 | M |
| A4 | Hotel | Reel 7 cafe glow at night | Hotel district | Build | Blender front, Studio interior | P2 | L |
| A5 | Bazaar shopfront with rolling shutter and board | Reel 7 cafe front | Mall Road | Build | Studio | P2 | M |
| A6 | Iron lattice footbridge | Reel 4 truss tunnel at 4.1 s | Station | Build | Studio parts or Blender | P2 | M |
| A7 | A-frame chapel | R1 | Pine Lookout | Build | Studio | P3 | S |
| A8 | Water tank on legs | Reel 4 towers as analog | Station | Build | Studio | P3 | S |
| V1 | Track set on a 4-stud gauge | Original | Whole line | Build | Studio, Blender rail profile if needed | P1 | M |
| V2 | Toy-train locomotive, original design | Reel 7 detail bar | Whole line | Build | Blender PBR, SurfaceAppearance | P1 | L |
| V3 | Coach, two variants | Reel 7 detail bar | Whole line | Build | Blender | P1 | M |
| V4 | Jeep taxi, original design | Reel 7 | Road, taxi stand | Build | Blender | P2 | L |
| V5 | Scooter | Reel 7 | Bazaar | Build | Blender | P3 | M |
| P1 | Sodium lamp post with light | Reel 2 lanterns at 8.8 s; R1 lamp | Everywhere | Build | Studio, SpotLight and PointLight | P1 | S |
| P2 | Iron and timber bench | Reel 7 railing | Platform, lookout | Build | Studio | P1 | S |
| P3 | Signboard family: station board, shop boards, hotel sign | Reel 4 gate sign; reel 7 cafe sign | Everywhere | Build | Studio, SurfaceGui text | P1 | S |
| P4 | Prayer flags and cable bundles | Original | Bridge, bazaar | Build | Studio beams, no collision | P2 | S |
| P5 | Chai and momo stall | Original | Bazaar, station | Build | Blender | P2 | M |
| P6 | Railing and balustrade | Reel 2 at 8.8 s; reel 13 pier | Lookout, hotel, platform | Build | Studio | P1 | S |
| P7 | Trunks, suitcases, umbrellas, crates | Reel 4 prop clusters | Prop clusters | Build | Studio, Blender for umbrellas | P3 | S |
| G1 | Deodar pine set, three sizes | R1 pines | Everywhere | Build | Blender with leaf cards | P1 | M |
| G2 | Grass tufts, moss, ferns | Reel 2 grass in cracks | Wall bases, cracks | Build | Terrain grass plus mesh tufts | P2 | S |
| G3 | Tea bushes | Original | Tea terraces | Build | Blender | P3 | S |
| C1 | Kawaii base body | Reel 13 at 24.9 s | All cast | Build own (a catalog body would tie the cast to someone else's item) | Blender R15 with cages and attachments, Studio Avatar Setup | P1 | L |
| C2 | Face decal sets, eight expressions each | Reel 13 at 3.6 and 6.5 s; reel 1; reel 12 cover | All cast | Build | Painted textures, Decal swap script | P1 | M |
| C3 | Hair modules | Reels 13, 1 | All cast | Build | Blender, accessory attachments | P1 | M |
| C4 | Layered hill-town clothing | Reels 1, 14, R4 | All cast | Build | Blender with cages | P1 | L |
| C5 | Classic shirt and trouser textures for crowds | Reel 14 cards; reel 8 prints | Bazaar crowds | Build | Texture templates | P2 | S |
| C6 | Hand props as accessories: umbrella, lantern, school bag | Reel 11 trick | Cast | Build | Blender, posed by animation | P2 | S |
| N1 | Idle and pose set | Reels 1, 13, 14 | All scenes | Build | Animation Editor, MCP animation generation for drafts | P1 | M |
| N2 | Walk, cold walk, run | Reel 2 (default only) | All scenes | Build | Animation Editor | P1 | M |
| N3 | Dance emotes | R1, R4 | Social posts | Source from the catalog emotes the player owns | Catalog | P3 | S |
| X1 | Lighting presets: dawn fog, overcast day, night rain | Reels 2, 4, 7 | Everywhere | Build | Lighting, Atmosphere, ColorCorrection, Bloom, SunRays | P1 | S |
| X2 | Steam and smoke | Reel 4 smoke plumes | Train, chai stall, chimneys | Build | ParticleEmitter flipbooks | P1 | S |
| X3 | Rain and splashes | Reel 2 rain | Night scenes | Build | Particles | P2 | S |
| X4 | Breath vapour | Original | Cold scenes | Build | Small particle on the head | P3 | S |
| X5 | Lamp light shafts | Reel 4 spotlights | Night scenes | Build | Beams with soft textures | P2 | S |
| X6 | Supernatural or memory moment | Reel 12 code tunnel; reel 6 colour shift | Story beats | Build | ColorCorrection tween, particles | P3 | M |
| K1 | Cutscene camera rig | Reel 4 flythrough | Every scene | Build | Luau camera paths with smooth easing | P1 | M |
| K2 | Teaser title and end card templates | Reels 12, 8, 11 | Social posts | Build | Video editor outside Roblox | P2 | S |
| K3 | Character turnaround stage | Reels 3, 9 | Character posts | Build | Studio scene with turntable script | P3 | S |
| S1 | Ambience bed | None heard | Everywhere | Source from Roblox's audio library or record | Studio Sound groups | P2 | S |
| S2 | Original theme | Inferred trend | Teasers | Compose or commission | Outside Roblox | P3 | M |

## 8 Top-down map

<!--MAP-->

The town climbs a ridge from the tea terraces at the bottom to the lookout at the top. The road winds up in switchbacks; the toy train climbs beside it and crosses it twice; stairs cut straight up between the bends for people on foot.

**Districts**

1. **Station Ridge** (centre): station building, platform, footbridge, water tank, the line's loop. Interior: waiting room with a ticket window.
2. **Mall Road Bazaar** (above the station): a stepped lane of shopfronts with tin roofs, the chai and momo stall, cable bundles, the jeep taxi stand at its foot. Interior: the chai shop.
3. **The Hotel** (east end of Mall Road, on the cliff edge): timber verandas facing the cloud sea. Interiors: lobby, corridor, one room.
4. **Mist Bridge** (west): the stone arch bridge over the gorge, prayer flags, the fog sea below.
5. **Pine Lookout** (top): A-frame chapel, concrete wall, benches, railing over the view.
6. **Lower Bend and Tea Terraces** (bottom): the hairpin where the train crosses the road, milestone, terraces falling away.

**Routes:** Hill road (vehicles, switchbacks); the railway (shares the road at two crossings); stair paths (pedestrian shortcuts between bends).

**Staging spots**

1. Platform bench at dawn (the vertical slice).
2. Footbridge, looking down on the platform.
3. Hotel veranda over the cloud sea.
4. Middle of Mist Bridge in rain.
5. Lookout railing, group pose (the reel 13 shot).
6. Lower hairpin as the train crosses the road.

## 9 Reference views needed

Every building and vehicle here is an original design, so each needs drawn views before modelling. "Hidden" lists surfaces that no reel or photo will show and must be designed from scratch.

| Asset | Views needed | Hidden surfaces to design |
|---|---|---|
| Toy-train locomotive | Front, side, back, top | Cab interior, running gear underneath, back of the coal bunker |
| Coach | Front end, side, top | Interior seats and lights, roof vents, underframe |
| Station building | Front (platform side), road side, both ends, roof plan | Road-side wall, back office, roof drainage |
| Hotel | Front, side, back, roof plan | Back service yard, lobby and room interiors |
| Mist Bridge | Side elevation, deck from above, underside | Arch underside and its supports at the gorge walls |
| Jeep taxi | Front, side, back, top | Interior, roof rack, underside |
| Chai stall | Front, side, back | Back storage, gas cylinder side |
| Lamp post and benches | Front, side | None |
| Heroine and boy | Front, side, back, top | Back of the hair, back of every clothing layer, top of the hair and hat (the fashion reels mostly show fronts; only the R6 turntables in reels 3 and 9 show backs) |

## 10 Modular kit plan

1. **Measure first.** Asset 1 sizes everything against the real kawaii avatar in Studio. Starting values to confirm there:
   1. Grid: 2 studs. Every module edge lands on it.
   2. Wall module: 8 studs wide, 12 studs tall per floor.
   3. Door opening: 4 by 8 studs. Window: 4 by 5 studs, sill at 3 studs.
   4. Track gauge: 4 studs, wider than true scale so it reads next to big-headed characters.
   5. Track pieces: 16-stud straight, 22.5-degree curve at a 64-stud radius.
2. **Pivots.** Walls pivot at the bottom left corner on the grid line, facing out; floors and platforms at their centre; track at the start of the rail centreline; props at the centre of their footprint on the ground. Set each model's WorldPivot so it snaps.
3. **Material reuse.** Eight MaterialVariants cover almost everything (asset 2). Hero meshes (train, hotel front, characters) get SurfaceAppearance PBR maps. Colour variety comes from part colour on a neutral variant, not new textures.
4. **Collisions.** Props use Box collision; vehicles use Hull; foliage, flags, cables and decals have collision off; stairs get an invisible ramp so characters walk smoothly.
5. **Rigs.** Characters are R15 with layered clothing cages. The train follows a scripted path along the track centreline rather than physics, so it never derails on camera.
6. **Pieces that build more than one place.**

| Piece | Builds |
|---|---|
| Wall module family | Station, hotel, bazaar shops, chai shop |
| Tin roof module | Station, bazaar, stall, water tank cover |
| Stone retaining wall | Station ridge, road edges, bridge ends, terraces |
| Railing and balustrade | Platform, hotel veranda, lookout, bridge |
| Lamp post | Every district |
| Signboard frame | Station name, shops, hotel, milestone |
| Pine set | Every district |
| Carved valance trim | Station, hotel, shop awnings |

## 11 Vertical slice: Platform 1 at dawn

**Location:** Station Ridge platform, 5:40 in the morning, thick fog, light drizzle.

**Minimum assets:** terrain patch and retaining wall, three track straights and a buffer stop, platform, station front built from the wall and roof kit, two lamp posts, one bench, the station name board, the locomotive and one coach, the heroine, the boy, the dawn-fog lighting preset, steam, drizzle, breath vapour, the camera rig, one title card.

**What it tests:** whether fog and materials make simple geometry read as real (environment); whether the kawaii cast sits well in that realism (characters); whether warm lamps against cold fog work (lighting); whether the camera rig cuts like the reels (camera).

**Scene plan, about 28 seconds:**

| Time | Shot | Reference |
|---|---|---|
| 0 to 2 s | Black. The heroine's eyes open in the fog, close-up | Reel 12 at 0.8 s |
| 2 to 6 s | Wide, low: fog rolls across the empty platform, two lamps glow, the train's headlamp appears far down the line | Reel 4 at 0.4 s; reel 2 at 8.8 s |
| 6 to 9 s | Push-in from her face to her whole body on the bench, breath steam, shawl, monkey cap | Reel 1 at 1.0 to 3.1 s |
| 9 to 13 s | The train pulls in, a burst of steam fills the frame, lit coach windows slide past | Reel 4 smoke; reel 10 burst timing |
| 13 to 16 s | The boy steps down with a suitcase; extreme close-up of his amber eye | Reel 13 at 3.6 s |
| 16 to 19 s | Title card: "FOGLINE" in serif, a slight RGB split, then clean | Reel 12 at 9.4 s |
| 19 to 24 s | Side-on tracking shot as the two walk along the platform in drizzle | Reel 2 chase camera |
| 24 to 27 s | High angle from the footbridge as the fog swallows them | Reel 4 top-down at 9.7 s |
| 27 to 28 s | End card: "Episode 1" and "Coming soon" | Reel 12 at 12.2 s |

**The first 10 assets** are the list in section 1.4, in that order.

## 12 Sources and files

- The 14 reels and 6 related reels at the links above, viewed signed out on 13 December 2026.
- Roblox Creator Hub documentation on the Studio MCP server and on dynamic heads (facial rigging, cages, attachments, Avatar Setup).
- Ropilot's site (ropilot.ai) for what the tool does.
- Frames: `reels-research/frames/` (81 reel frames, 6 related covers).
