You're joining FOGLINE, my original animated series, in the repo https://github.com/samrat10000/roblox-boss. Claude did the research and set the plan. Your job is planning plus a look-and-feel site that shows how the world, cast and first scene will look and feel. You do not build anything in Roblox Studio or Blender; that comes after I sign off your work.

1 Read first, in this order
1.1 AGENTS.md (the shared rules; follow them)
1.2 STATE.md
1.3 PLAN.md (decided: Roblox Studio for the world, Blender for the train and characters)
1.4 docs/fogline-brief.md (canon: Dhundgarh, Kabir and Meher, Nani Roop, Hotel Paradiso, the fog at 6:40, the locked fourth floor, The Last Timetable)
1.5 research/reels-report.md (study of 14 Roblox reels: why they look good, the cast style, the map, the modular kit, the vertical slice shot list). The frames it cites are not in the repo; the text describes each one.
1.6 research/assets-claude.md and research/assets-codex.md (free asset sources and their licenses)

2 Planning docs, written into planning/
2.1 planning/world.md: the six districts of Dhundgarh with what's in each, the road, rail and stair routes, the six staging spots, and the three lighting moods (dawn fog, night rain, golden hour) with what changes between them.
2.2 planning/assets.md: the first 10 assets from PLAN.md section 3, each with size on the 2-stud grid, Studio or Blender, what it depends on, which free kit piece (if any) can stand in with its license, and a one-line "done when" check.
2.3 planning/cast.md: Meher and Kabir (placeholders, see the brief section 5) with body proportions, the eight face decals, hair modules, every clothing layer, colours, and a short note on how each moves. Use the reel study section 4 as the start.
2.4 planning/slice.md: "Platform 1 at dawn", shot by shot, with time, camera position and move, lens feel, light, what's in frame, and which asset each shot needs. Decide whether it plays at 5:40 or 6:40 and say why in one line.
2.5 planning/questions.md: only the decisions that need me, each with your recommendation.

3 The look site, written into site/
Static HTML, CSS and JS that opens from site/index.html with no build step. Libraries from a CDN are fine (three.js for simple 3D blockouts if it helps). Pages:
3.1 Mood: the three lighting moods as colour palettes with hex values, plus the look in words. Make me feel the fog.
3.2 Materials: swatches for the eight MaterialVariants in PLAN.md (wet asphalt, mossy stone, plaster, dark timber, board-formed concrete, tin in three colours, rusted iron).
3.3 Map: a top-down district map of Dhundgarh with the ridge, switchback road, railway crossing the road twice, stair paths, the six staging spots and Hotel Paradiso on the cliff edge.
3.4 Cast: character sheets for Meher and Kabir, each with front, side, back and top views, the eight face decals, hair modules and the outfit layers. Show the backs and tops properly; the reels never did.
3.5 Hero props: front, side, back and top views of the toy-train locomotive, one coach and the station building.
3.6 Slice: shot boards for every shot in planning/slice.md, one frame each, with timing.

4 Rules for this job
4.1 Everything original. The reels show principles only. No outfit codes, brand names, logos or characters from them, and no copied asset art.
4.2 No generic AI UI: no dot-separated labels like "x · y", no gradient blobs, no emoji headers, no stock card grids. It should feel hand-made, like a studio's pre-production bible.
4.3 Number every task list as 1, 1.1, 1.2.
4.4 Small commits, message shaped "<area>: <what> (codex)". Claim and release your line in STATE.md as AGENTS.md says, and add a dated log entry when you stop.
4.5 Write only in planning/ and site/, plus STATE.md. If you think another file is wrong, say so in STATE.md rather than editing it.
4.6 Where something is unclear, pick the sensible default, note it in planning/questions.md, and keep going.

5 When you finish
Push to main, then tell me in a few lines what's in planning/ and site/, how to open the site, and the three things you most want me to look at.
