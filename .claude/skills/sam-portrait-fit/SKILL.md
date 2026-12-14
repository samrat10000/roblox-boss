---
name: sam-portrait-fit
description: Fit a SAM Studio character's 3D study to its concept portrait in the roblox-boss repo, measured, built in the studio's own geometry and atlas code, and proven with the standard review plates.
---

# sam-portrait-fit

Use this skill whenever a SAM Studio character (A01 to A40 in `site/sam-studio`) must be rebuilt, corrected or added so its 3D study matches its concept portrait. The full method, numbers and worked examples live in `site/sam-studio/CLAUDE-HANDOFF.md`. Read it first and keep tables there, not here, so they do not drift.

## 1. Inputs

1. The owner's target: `dist/lineup.png` (A01 to A06 left to right, 1774 x 887) or `dist/portraits/Axx.webp`, plus any newer owner change. Pull main and read `STATE.md` and the handoff's section 1 table before measuring. The newest owner decision wins over the lineup (A01 today is the black hooded jacket with no keys).
1. The resolved recipe: `node AvatarKit/resolve.cjs Axx`. Keep catalog IDs and slot IDs stable. `portraitFit` is non-enumerable, so re-resolve after any spread or JSON round trip.
1. The benchmarks: A01 current, A01 classic (`outer.burgundy_track`) and A03 Haze, with their plates in `site/sam-studio`.

## 2. Reproduce the benchmarks first

Run from `site/sam-studio` with Node 22 or later. Use a fresh review directory every time; the scripts refuse to overwrite.

```bash
review=$(mktemp -d)/sam-review
npm install --prefix "$review" pngjs@7 --no-audit --no-fund
export NODE_PATH="$review/node_modules"
node build.cjs && git checkout dist/data.js   # build stamps data.js; keep sources untouched
node AvatarKit/test.cjs
node check.cjs
node review.cjs A01 "$review/redline"
node review.cjs A01 "$review/classic" classic
node review.cjs A03 "$review/haze"
blender --background --factory-startup --python-exit-code 1 --python review_blender.py -- "$review/haze"
```

1. Repeat the Blender line for each review folder. Where only the `bpy` Python module exists, run `review_blender.py` through `runpy` with `sys.argv = ["blender", "--", folder]`; it passes on Blender 5.3.
1. Compare `views.png`, `face.png`, `profiles.png` and `jaw.png` with the checked-in plates (`A01-views.png`, `A01-classic-views.png`, `A01-face.png`, `A03-*.png`). Pixel-diff them and record any difference before touching a new character.

## 3. Measure before building

1. Write a fit record: source file, crop origin, orientation, approved changes, visible landmarks, hidden surfaces, open decisions. Name character left and right separately from screen left and right.
1. Work in lineup pixels with the handoff transform `X = (localX - 172) / 6.32`, `Y = (748 - imageY) / 6.32`, `Z = depth / 6.32`. Soles sit on row 748. Find each character's sheet origin yourself (A01 is 0, A03 is 575).
1. Mark crown, fringe edge, both eyes, mouth, jaw corners, chin, neck, shoulders, sleeve ends, hands, waistband, crotch, pockets, knee folds, hems and shoe bottoms. Measure the face inside the hair separately from the hair silhouette. Mark the far eye, garment back and hidden shoe surfaces as inferred.

## 4. Build inside the studio, not beside it

1. Author geometry as a study function like `hazeStudy` in `dist/haze.js`, called from `redline()` in `dist/redline.js` and routed from `geometry()` in `dist/model.js`. Never ship a separate Blender-only model as the library asset; Blender imports the studio's grouped output.
1. Order: block head, throat, torso, feet and limbs, then check jaw, chin, shoulders and soles front and profile; `loft` rows `[imageY, centreX, halfWidth, depthRadius, depthOffset]` top to bottom, more rows at jaw, gathers, hems and soles; `sweep` for trim, chains, brows and rims; `wave` for hair (cap, crown, nape, side layers, fringe, a few tips, staggered in length, bend and depth); one pair of eyes on the skin with brows, mouth and frames separate; then underlayer, outer garment, pockets, closures, accessories, shoes and sole. Use `setArm(side)` for every sleeve part and clear it before the torso.
1. Build a texture atlas from the portrait (320 px stride, like `haze-atlas.cjs`). Give skin, eyes, hair, fabric and each visible accessory its own region, clean every feature out of the surfaces behind it, split UVs at side seams and give sides and backs their own fabric sample. Register the atlas through every consumer: mesh flag, `raster` sampler, OBJ material, PNG attachment, atlas height, script order in `dist/index.html`, `check.cjs` and `review.cjs`. Prefer a shared texture registry over another two-way conditional, and keep A01 and A03 output identical through that change.
1. The registry exists now: write `<name>-atlas.cjs` (origin, 320 x 1024) that emits `dist/<name>-map.js` as `portraitAtlases.<Name>={height,rgb,png}`, a study function in `dist/<name>.js`, add both scripts after `haze.js` in `dist/index.html`, and list the preset in the `study` map in `dist/redline.js` and `fitStudy` in `dist/model.js`. `check.cjs` then covers it automatically.
1. Atlas cleaning patterns that worked on A04 and A06: fill along the row where the cloth pattern runs across (stripes, strap), along the column where strands run down (clips, headband), mirror the other hip about the leg centre for anything lying on denim (satchel, chain), recolour the pale matte halo inside the hair box as hair, and copy every accessory that becomes geometry into its own island before cleaning (satchel, headphone cups).
1. Anything the portrait shows covered (upper sleeves under hair, sweater sides) samples a clean island for every face, front included, so no row fill streak reaches the model. Don't switch UV source mid-surface on a threshold: the triangle that crosses it samples everything in between and draws a seam.
1. When the face is off the body centre (A06 face at x 175.5, body at 172), centre the head, cap and fringe on the face and the body on the body. The eye meshes sample `[x, y+682]`, so they sit exactly over the portrait's eyes.
1. Head lofts use a boxy section (.39), so a round hair cap (.87) lets the cheek corners through. Make the cap at least 3 units wider than the head and less round (.6), and give it the cleaned portrait hair on the front and the strand island on the back and sides.
1. Hair that the portrait puts behind an accessory must be behind it in z too: narrow the bob at cup height and start spiky tips behind the cup. Root fringe locks on the cap (z 44 at the crown) so they don't stand up in profile.
1. Jean and garment lofts are boxy (.55): a belt chain or strap needs z near the full front depth (about 44 to 47) to stay outside, not the ellipse estimate.
1. Fit the silhouette by numbers: compare the portrait and the front render row by row (`compare.py` and the edge table) and pull in whatever sticks out, usually hair waves at the temples and sleeve shoulders.
1. Record the source and permission of every sampled image. Do not substitute an image the owner did not supply.

## 5. Review and deliver

1. Run the commands in section 2 for the new preset too, then the Blender conversion. Inspect level front, three-quarter, both profiles, back, face at four angles, bare jaw (`jaw.png`), top, sole, arms out and wave (`fit.png`). Turn until the far lens nearly disappears; look for doubled eyes, floating bridges, second mouths, stretched projections and holes at the shoulder.
1. Re-run the A01 current, A01 classic and A03 reviews and confirm their plates are unchanged.
1. Never present a front-only textured plane, a cached portrait or a still render as the 3D result. Hidden surfaces are estimates. Leave rig, fit and approval fields to the owner.
1. Return: skill path, exact commands, comparison and profile plates, asset IDs reused or added, source and license notes, changed files, remaining defects and the next decision for Sam. Update the matching cast ZIP folder when publishing. Follow `AGENTS.md`: claim in `STATE.md`, small commits, log entry, and push only when Sam says so.

## 6. Mistakes this skill exists to prevent

1. Building from an outdated look (burgundy jacket and keys after the owner chose the black hooded jacket with no keys).
1. A large exposed forehead with a centre part and vertical bangs instead of broad locks sweeping across the brow.
1. Bright eye whites behind the glasses instead of matched iris size, lid angle and fringe shadow.
1. Smooth dome sleeves instead of measured shoulder, elbow, gather and cuff sections.
1. A thin profile and a plain rear: seat, flare, back pockets, hem, sole and denim grain need their own depth and texture.
1. Invented procedural fabric instead of colour sampled from the portrait.
1. Checking only the front: the profile and back are where a fit fails.
