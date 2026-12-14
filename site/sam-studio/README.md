# SAM Studio

Explore 40 original avatar presets, swap modular parts and plan vertical shots. The presets are independent of any story. [Download the 40 studies](SAM-Cast-40.zip) or see the [six concept portraits](dist/lineup.png).

From this folder run `python -m http.server 8000 -d dist` and open http://localhost:8000. To create a standalone offline page, run `node build.cjs` with Node 22 and open SAM-Studio.html. Session edits stay in your browser until you export them.

## For Claude and Codex

Read [the handoff](AvatarKit/AGENTS.md). Use [catalog.json](AvatarKit/catalog.json) for stable part IDs and [production.json](AvatarKit/production.json) for dependencies. After editing the kit, run `node build.cjs`, `node AvatarKit/test.cjs` and `node check.cjs`. Run `node check.cjs cast` to regenerate individual study folders.

The OBJ studies are unrigged design previews. Check fit, joint placement and scale in Blender and Roblox Studio before production. A01 through A06 have concept portraits. The remaining 34 are schematic variations.

## Sources

SAM Studio uses project-generated artwork, meshes and previews. The research tab contains notes and links to the original creators on Instagram. Footage and frame captures are excluded. No license to third-party works is granted.

## A05 Ochre

[Three views of the revised mesh](A05-views.png). Select the unchanged A05 preset and use **Compare art** in Creator. The cap, locs and garments use separate catalog IDs. The front portrait guides proportions. Side and back details are estimates. The browser adds shading and grain that the OBJ materials do not reproduce. The cast archive includes this revision in A05-Ochre.
