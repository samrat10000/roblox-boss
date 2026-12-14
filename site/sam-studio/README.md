# SAM Studio

Explore 40 original avatar presets, swap modular parts and plan vertical shots. The presets are independent of any story. [Download the 40 studies](SAM-Cast-40.zip) or see the [six concept portraits](dist/lineup.png).

From this folder run `python -m http.server 8000 -d dist` and open http://localhost:8000. To create a standalone offline page, run `node build.cjs` with Node 22 and open SAM-Studio.html. Session edits stay in your browser until you export them.

## For Claude and Codex

[Start here for the portrait fitting skill](CLAUDE-HANDOFF.md). Includes A01 and A03 reference measurements, turn checks and repeatable Blender export commands.

Read [the handoff](AvatarKit/AGENTS.md). Use [catalog.json](AvatarKit/catalog.json) for stable part IDs and [production.json](AvatarKit/production.json) for dependencies. After editing the kit, run `node build.cjs`, `node AvatarKit/test.cjs` and `node check.cjs`. Run `node check.cjs cast` to regenerate individual study folders.

The OBJ studies are unrigged design previews. Check fit, joint placement and scale in Blender and Roblox Studio before production. A01 through A06 have concept portraits. The remaining 34 are schematic variations.

## Sources

SAM Studio uses project-generated artwork, meshes and previews. The research tab contains notes and links to the original creators on Instagram. Footage and frame captures are excluded. No license to third-party works is granted.

## A05 Ochre

[Three views of the revised mesh](A05-views.png). Select the unchanged A05 preset and use **Compare art** in Creator. The cap, locs and garments use separate catalog IDs. The front portrait guides proportions. Side and back details are estimates. The browser adds shading and grain that the OBJ materials do not reproduce. The cast archive includes this revision in A05-Ochre.

## A01 Redline

Open the studio with `#review-A01` added to its URL or choose Redline and Compare art. Drag the right pane to inspect depth. [Front comparison](A01-compare.png), [four angles](A01-views.png), [packed Blender study](A01-Redline.blend), [GLB](A01-Redline.glb).

A01 now wears the [black hooded jacket](A01-jacket.png). Choose Burgundy track in Outer to restore the original detailed jacket. Both looks use the original lineup for the avatar. The new jacket uses garment texture samples from the owner-supplied front reference. No rights to redistribute the reference are implied. Side and rear forms and fabric are inferred. Skin and eyes use separate texture regions. Frames, brows and mouth are separate geometry. Open with #face-A01 for a close inspection or see the [face study](A01-face.png). Jewelry also appears in the underlying fabric texture. Side seams, hair ends and pose intersections need further work. Outfit swaps keep the portrait head if its settings stay unchanged. Other edits use simplified fitting geometry. Reset restores the full study.

The source is in dist/redline.js. The offline texture data is checked in. Only when changing the atlas, run node atlas.cjs with the path to the 736 x 1307 reference PNG as its argument and pngjs 7 available, then rebuild. Keep Redline.png alongside the OBJ and MTL. The Blender and GLB copies are unrigged review files. No production fit or Roblox compatibility is claimed.

## A03 Haze

Open the studio with `#review-A03` or choose Haze and Compare art. [Comparison](A03-compare.png), [face study](A03-face.png), [bare jaw](A03-jaw.png), [profiles](A03-profiles.png), [four views](A03-views.png), [Blender](A03-Haze.blend), [GLB](A03-Haze.glb).

The unedited study uses the project's original lineup for the front. The back, hidden eye, ear pads and garment depth are inferred. Wardrobe edits retain the detailed head with simplified clothing. Head edits return to the original fitting meshes. Reset restores the full study. This is an unrigged model. Keep Haze.png beside the OBJ and MTL. The UV atlas can be regenerated with node haze-atlas.cjs and pngjs 7.
