# Claude handoff | Build a SAM Studio portrait fitting skill

**Your task is to create and test a reusable skill for this repository.** Start from the original SAM portrait, fit a rotatable character, prove its shape from multiple angles, and export the same geometry the owner evaluated in Creator. Preserve the existing presets. Use a scratch directory for the first exercise.

Read [the repo rules](../../AGENTS.md), [the current log](../../STATE.md) and [the AvatarKit contract](AvatarKit/AGENTS.md) before editing. These files describe authoring and review. The models here are unrigged studies. A rendered likeness does not establish R15 compatibility, animation fit or production approval.

## 1. Establish the visual target

Use [the original lineup](dist/lineup.png) for identity. The first six characters run left to right. A library thumbnail can be a model render. Always check the lineup and the owner's latest changes first.

| Study | Keep | Inspect |
| --- | --- | --- |
| A01 Redline, current | Black hooded jacket, short outer sleeves over gathered sleeves, red tabs, pocket pose, black wolf cut, red frames, wide black denim, **no keys** | [Current comparison](A01-compare.png), [turn](A01-views.png), [face](A01-face.png) |
| A01, classic | Same head and jeans. Set only `outer.burgundy_track` for the earlier outfit. Keep keys off even though the lineup includes them. | [Classic turn](A01-classic-views.png) |
| A03 Haze | Asymmetric lilac fringe over the character's right eye, one visible iris, tapered jaw, charcoal tee, striped underlayer, headphones, silver tag, grey cargos | [Comparison](A03-compare.png), [turn](A03-views.png), [face](A03-face.png), [both profiles](A03-profiles.png), [bare jaw](A03-jaw.png) |

![Haze original on the left and revised study on the right](A03-compare.png)

### 1.1 Learn from the earlier A01 attempt

The owner supplied front, high-angle and turn renders of an earlier burgundy version. The table records what was visible in those images. The old mesh and its settings were unavailable. Diagnose by rotating and isolating parts before guessing at the cause.

| Visible discrepancy | Correction and evidence |
| --- | --- |
| Large exposed forehead, centre opening and mostly vertical bangs | Mark the crown, part, eyebrow line, glasses bridge and lowest curl. Build broad interleaved locks sweeping across the forehead, shorter outward tips and long side pieces reaching the collar. Verify negative space around the brows in front view. |
| Bright white eye shapes dominate behind the glasses | Match iris size, eyelid angle and shadow under the fringe. Keep the eyes close to a single face surface. Give the bridge and rims their own depth. Turn to both sides until the far lens nearly disappears. Look for doubled eyes or a floating bridge. |
| Smooth dome from neck to cuff, mostly uniform jacket surface | Measure shoulder, elbow, widest gather and narrower cuff individually. Build changes in section radius and depth. Wrap the stripes around each sleeve. Inspect side depth, pocket opening and ribbing against the classic turn. |
| Thin side view and a broad, plain rear with reduced denim detail | Inspect with the camera level. Give the seat, flared legs, back pockets, hem and sole independent depth. Continue the denim grain, stitching and wear around the side seam. Check both an orthographic profile and a rear view. |
| Keys remained in the old render | Resolve the current preset before modeling. Remove keys from the mesh and the underlying denim texture. Keep the optional catalog item available. |

The elevated screenshot is useful for checking the crown. It foreshortens the body. Use a level camera for proportional comparisons. Preserve the effort visible in the old glasses and hardware while correcting the overall form.

## 2. Measure before building

2.1 Write a short fit record for each character. Record the source file, crop origin, orientation, approved changes, visible landmarks, hidden surfaces and open decisions. Identify character left and right separately from screen left and right. Measure the outer silhouette and the face inside it independently. Hair width does not determine cheek width.

2.2 The working unit for A01 and A03 is a pixel in the 1774 × 887 lineup. X runs right, image Y runs down and positive depth points toward the camera. A01 starts at sheet X = 0. A03 starts at X = 575. Subtract that origin before using the following neutral transform. Verify the origin independently for each new character.

```js
const X = (localX - 172) / 6.32
const Y = (748 - imageY) / 6.32
const Z = depth / 6.32
```

The soles sit at image row 748. The OBJ writer divides study coordinates by 100. Preserve the baseline when adjusting hair or feet. Use the actual projection in [render3.js](dist/render3.js) for comparisons. Its camera is orthographic. Avoid rescaling the head and body separately to make screenshots agree.

2.3 Mark crown, fringe edge, both eyes even if one is inferred, mouth, jaw corners, chin, neck opening, shoulders, sleeve ends, hands, waistband, crotch, pockets, knee folds, hems and shoe bottoms. Compare left and right contours at the same rows. Separate anatomical landmarks from clothing volume. Mark the far eye, garment back and hidden shoe surfaces as inferred where only a front view exists.

### 2.4 Worked correction for Haze

The old cheeks stayed wide through the mouth line. The revised [head loft](dist/haze.js) moves the jaw inward and its underside forward. The eye plane remains at depth 60. The mouth stays near row 265.

| Image row | New half-width | Depth radius | Forward centre offset |
| --- | ---: | ---: | ---: |
| 242 | 51 | 60 | 0 |
| 252 | 48 | 59 | 1 |
| 261 | 44 | 55 | 5 |
| 266 | 41 | 51 | 9 |
| 272 | 35 | 44 | 15 |
| 277 | 27 | 35 | 22 |
| 279 | 21 | 29 | 25 |
| 280 | 16 | 23 | 28 |

At row 272 the previous half-width was 49. Reducing it to 35 exposes a jaw angle without moving the eye or mouth. Narrow the neck with it and refit the temple locks. These measurements are specific to A03. Inspect the head with the bangs hidden before accepting the silhouette.

![Haze geometry with accessories and face texture suppressed](A03-jaw.png)

## 3. Build the mesh in the studio

3.1 Start with [catalog.json](AvatarKit/catalog.json) and [resolve.cjs](AvatarKit/resolve.cjs). Run `node AvatarKit/resolve.cjs A03`. Keep the returned selected object intact. The non-enumerable `portraitFit` property disappears during a spread or JSON round trip. Re-resolve the recipe after serialization. Keep slot IDs stable, apply hides only where specified, and use null for an absent optional accessory.

3.2 Follow [geometry](dist/model.js) into [the shared portrait functions](dist/redline.js) and [hazeStudy](dist/haze.js). These JS functions author the study. Blender imports the grouped output. A01 uses the hooded or classic branch. A03 receives the same geometry helpers. Edited outfits can use simpler fitting geometry, while compatible wardrobe swaps keep the detailed head. Any identity change must invalidate an incompatible cached head.

3.3 Build in this order.

1. Block the head, throat, torso, feet and limb volumes. Confirm the jaw, chin, shoulder and sole positions from front and profile.
2. Use `loft(slot, color, rows, uv, exponent, segments)`. Each row is `[imageY, centreX, halfWidth, depthRadius, depthOffset]`. Order rows from top to bottom. Lower exponents give squarer sections. Make the face plane broad enough for decals and use more rows at the jaw, sleeve gathers, hems and soles.
3. Use `sweep` for curved trim, necklace strands, brows and rims. Use `wave` for hair that changes direction in depth. Start with a hair cap, then crown, nape, side layers, fringe and a few fine tips. Stagger lengths, bend points and depth. Inspect the crown, temple gaps and ends against the collar.
4. Put one pair of eyes on the skin. Add brows, mouth and frames separately. Test from both oblique angles. If a second mouth appears, inspect the hair and skin UV samples as well as the mouth geometry.
5. Build separate underlayer, outer garment, pockets, closures, headphones, shoes and sole. Set the arm side while making all sleeve and wrist components. Clear it before making the torso. Verify relaxed, arms-out and wave poses. Keep accessory straps and chains attached when moving.
6. Return parts carrying `slot`, `id`, `pts`, `faces`, color, UVs and motion metadata. Verify that the detailed branch, wardrobe fallback and reset all select the intended parts.

## 4. Map materials without duplicating features

Read [atlas.cjs](atlas.cjs) and [haze-atlas.cjs](haze-atlas.cjs). Haze uses a 320 × 1024 atlas. Redline uses 320 × 1344. Both have a 320-pixel stride. The renderer samples pixel centres and OBJ export flips V. If dimensions change, update the raster sampler, OBJ conversion and bounds tests together.

4.1 Reserve separate texture regions for skin, eyes, hair, fabric and visible accessories. Extend edge colors into the matte. Clean features out of every surface behind them. For example, Haze's pendant has its own UV region with clean fabric underneath. A01 needed both the key geometry and painted keys removed.

4.2 Split UVs at the side seams. Use a separate fabric sample for side and rear panels. Projecting the front indiscriminately across depth creates stripes, mirrored hardware and doubled facial details. Check the inside of the hair against the cheek.

4.3 A new preset needs its own texture registration. Trace the existing Haze flag through mesh creation, the raster sampler, OBJ material name, PNG attachment, atlas dimensions, script order in [index.html](dist/index.html), [check.cjs](check.cjs) and [review.cjs](review.cjs). For additional characters prefer a shared texture registry over adding another two-way conditional. Keep the current exports working through that change.

4.4 The checked-in maps work offline. Haze can be rebuilt with `node haze-atlas.cjs`. Rebuilding the Redline map requires the owner's original 736 × 1307 jacket PNG as the argument to `node atlas.cjs`. The raw photo is outside this repo. Do not substitute another image or publish session captures. Record new asset provenance and permissions.

## 5. Reproduce and inspect

From `site/sam-studio`, use Node 22 or later. Review tools use pngjs 7. The browser app needs no package installation. The following PowerShell example keeps generated reviews separate from the tracked models. Choose a fresh directory for each run.

```powershell
$review = Join-Path $env:TEMP ("sam-review-" + [guid]::NewGuid())
npm install --prefix $review pngjs@7 --no-audit --no-fund
$env:NODE_PATH = Join-Path $review node_modules
node build.cjs
node AvatarKit/test.cjs
node check.cjs
node review.cjs A01 "$review/redline"
node review.cjs A01 "$review/classic" classic
node review.cjs A03 "$review/haze"
$blender = "C:/Program Files/Blender Foundation/Blender 4.5/blender.exe"
& $blender --background --factory-startup --python-exit-code 1 --python review_blender.py -- "$review/haze"
```

Repeat the Blender command for each output directory. [review.cjs](review.cjs) uses the same studio geometry and rasterizer. [review_blender.py](review_blender.py) imports the OBJ by group, checks the meshes, packs the texture, saves a BLEND and GLB, then reimports the GLB to check mesh count and texture dimensions. The Blender script requires background mode and starts from an empty scene. The scripts refuse to overwrite existing review results.

| File | What to inspect |
| --- | --- |
| `views.png` | Level front, three-quarter, profile and back. Compare head-to-body scale, garment thickness, hems and soles. |
| `face.png`, `profiles.png` | Identity at oblique angles, both profiles, fringe overlap, glasses arms, cheek seams and clipping. |
| `jaw.png` | Hair and neck accessories hidden, neutral head shading. Check the actual jaw, throat and chin. The eyes appear as simple geometry in this diagnostic. |
| `fit.png` | Top, sole, arms out and wave. Look for holes or layers left at the shoulder. |
| `bounds.json`, `resolved.json` | Compare per-slot bounds, stable IDs, missing assets and fit status. |
| `study.obj`, `study.mtl`, texture PNG | Open together. Verify named groups, material paths, UVs and the correct character texture. |

Also open the standalone page and dist/index.html. Choose the preset and Compare art, or append `#review-A01` or `#review-A03`. Drag the model through both sides, try Face detail, swap a garment, reset and download the study ZIP. Check the ZIP separately from the local Blender export. Visual review remains essential even when the scripts pass.

## 6. Turn this into the Claude skill

6.1 Create a project skill named `sam-portrait-fit` with a short SKILL.md entry point. Describe when it applies, required inputs, the measurement procedure, implementation steps, review commands and what to deliver. Link to this guide and call the shared scripts in this repo. Keep examples and numerical tables here so they do not drift.

6.2 Test first by reproducing A01 current, A01 classic and A03 without modifying their source files. Compare the plates to this guide. Record any differences before touching a new character. A useful second test is a fresh session asked to diagnose an overly broad A03 jaw and duplicate glasses on a turn. It should identify the relevant geometry and texture files and request the right evidence.

6.3 For the next owner-selected character, produce a landmark sheet and an isolated study. Evaluate the actual turn and a narrow vertical shot. Show any residual deviations. Never pass a front-only textured plane, a cached portrait or a still render off as the 3D result. Hidden surfaces are estimates. Leave rig, fit and approval fields unchanged until independently verified.

6.4 Return the skill path, exact test commands, comparison and profile plates, asset IDs reused or added, source and license notes, changed files, remaining defects and the next decision for Sam. Update the matching cast ZIP folder and its texture when publishing a revision. Verify untouched character folders remain identical. Follow the repository claim, log and commit rules.

## 7. First message to Claude

> Read this handoff and create the sam-portrait-fit skill in this repo. Run the three scratch reproductions in section 5 before editing any character. Show me the comparison and profile evidence, describe any mismatches, and give me the skill path and test results. Preserve A01’s black jacket and empty belt, A03’s tapered jaw and both characters’ catalog IDs. Leave production approval to me.
