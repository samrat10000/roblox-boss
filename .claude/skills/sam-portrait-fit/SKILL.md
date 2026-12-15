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

## 5. Fix rounds (measure, fix the worst, measure again)

1. Each round starts with numbers, not looks. From `site/sam-studio`, after `node review.cjs Axx <folder>`:
   1.1. `python3 ../../.claude/skills/sam-portrait-fit/scripts/fit.py score ORIGIN <folder>/views.png` gives silhouette match and colour error for head, torso, legs and all. Write both into the fit record each round. A round that lowers a score is reverted.
   1.2. `fit.py miss ... out.png` shows where the model sticks out (blue) or falls short (red).
   1.3. `fit.py edges ORIGIN views.png Y0 Y1 STEP` lists the outer edge per image row. Move the loft or wave rows by the measured difference (shift the centre about 0.7 of it, the half width 0.3). On A06 this one step lifted the torso match from 0.935 to 0.964.
1. When `edges` shows one part sticking out, find which part with per-part bounds (the mesh points times 6.32 plus 172), then move that part. Mirrored waves fit both sides at once; when only one side is off, the part is usually an unmirrored fringe lock or a loft centred on the wrong x.
1. Then fix by eye what the numbers miss, worst first. Judge looks only in studio quality, the way Sam sees the character: `node ../../.claude/skills/sam-portrait-fit/scripts/studio.cjs Axx out.png` draws 8 yaws like the workbench, and adding `zoom` frames the head. The flat review plates hide flaws (they have no smoothing and only 3 angles), so a model can score well and still look bad there. Go round all 8 yaws plus the zoomed head, and name each flaw before fixing it.
1. To find which part draws a flaw, list per-part bounds, then re-render with `HIDE=i,j` (part indexes) until the flaw goes. Fix that part; don't guess.
1. Check every lesson below before calling a round done.
1. Lessons from the A04 and A06 rounds:
   1.1. Any face seen side-on that samples the front portrait draws horizontal streaks (one column repeated) or ladders. Give every lock, cap and sleeve a `.side` map that turns z into a 2D patch of a clean island, never a single column or row. Do this for fringe locks and long front locks too (`Object.assign(front,{keepEdge:true,back:front,side})`).
   1.2. A hair cap's sides show only between strands, so they sample the darker lower rows of the strand island. A light row there reads as a flat patch in profile.
   1.3. Long front locks get their own atlas island taken from the portrait's hair rows, with non-hair pixels replaced by the nearest hair pixel in the row. Sample narrowly around each lock's centreline (about 0.3 of the offset) and 4 px inside it, or the edges show the matte as a ladder.
   1.4. Don't re-UV a back curtain with a row-filled island: it shows horizontal stripes. The strand island stays for backs.
   1.5. Cloth under hair: copy the same column one pattern period up or down (stripes on A04 repeat every 69 rows) before filling along the row. A row fill across a tilted sleeve leaves dashes.
   1.6. Test colour classifiers on real pixels before trusting them. Olive knit has green about equal to red, so `g>r+8` missed it and wiped the sleeve.
   1.7. Clean islands for backs and sides must never clamp rows: a clamped row repeats down every column as a streak. Mirror rows back into the plain run instead.
   1.8. Jean backs mirror the front panels, and the sides sample just inside each leg's edge. Add a seat loft across both legs at the hips, or the shirt shows between the legs from behind.
   1.9. Headphones: measure the band's centreline from the portrait's silver arc, sit it 2 px under the arc, and put its depth on top of the hair (cap front surface plus about 10), easing back toward the cups. Push the fringe and bob roots behind it, so the band reads as a clear silver arc from the front; a band at the cap surface is buried by the first hair layer. Make the cups plain silver shells (25 rows, plate and pad) rather than textured ones, which streak, then add a bright rim torus and a dark seam ring on the outer face so the side view isn't a flat disc. Fit each cup's outer edge with `edges`.
   1.10. The hair mass is often off the face centre (A04 hair centred at 170.5, A06 head top at 172). Measure it per row and centre the cap there.
   1.11. A lock that starts mid-air shows a flat cut end, which reads as a dark tab at the temple from the front. A thin root that pokes out shows as a rod. Start each lock with a thin root (radius 0.4) about 28 rows higher, 7 px toward the centre and 8 deeper, so the root stays inside the cap.
   1.12. A design that is only on the front (A06's black diagonal on the vest) must not be mirrored onto the back. Paint a plain back island instead, in colours measured from the portrait's plain knit: the base knit with its rib, black rib at the neck and armholes, a few small worn holes and the dark band that wraps round from the hem. Keep any reused front rows (the rib hem) on their own mapping.
   1.13. Bilinear lookup reads one row past an island's edge. Clamp island rows half a pixel inside (0.5 to 138.5 for a 140-row island), or a line of the next island's colours shows at the seam.
   1.14. Narrow sides of props (the satchel) take a plain column of the prop's own island. A column outside the prop shows the matte or the skin as a white panel from the side.
   1.15. Straps lie on the garment: set their depth to the garment surface plus the strap radius at each row. A few units more shows as a gap from the side.
   1.16. Under-hair layers that taper to a point early leave gaps that widen downward over the sleeve, which read as a sawtooth from the side. Keep their mid radii full and taper only at the last point.
   1.17. Compare art and model side by side at the same scale before and after every fix: `python3 ../../.claude/skills/sam-portrait-fit/scripts/fit.py heads ORIGIN <folder>/views.png out.png` puts the portrait's head and the model's front plate next to each other through the same mapping, enlarged twice. A headcmp that scales the zoomed studio render by eye is off by 10 to 20 percent and misleads on sizes.
   1.18. Long front locks must not reuse row-filled portrait pixels: wherever face or sweater showed between locks the fill repeats one row and reads as a ladder in the studio. Paint a darker strand island (auburn about 66, 39, 41 with a glint) and keep its edge falloff gentle (0.18 u squared), or the edge-on lock shows as a black line from the side.
   1.19. A `.back` map is called as back(x, y, z, t), while the main map gets uv(x, y, z, 1, t). Reusing one function for both turns t into undefined, the lookup returns NaN and the back faces draw pure black. Wrap it: `back:(x,y,z,t)=>f(x,y,z,1,t)`. Check every studio turn for pure black pixels.
   1.20. Measure the visible skin span per row (art against model). Where the art's hair covers the cheeks, move the face-framing locks in until the skin edge matches, and push their depth past the head surface at that x (a boxy head loft at 0.39 is about 56 deep at three quarters of its width), or the lock hides inside the face.
   1.21. Long hair needs hair over the ears: two or three locks per side from the crown down past the shoulder at depths between the front locks and the back curtain, or every side view shows a bare strip of head.
   1.22. A cap's top rows lie almost flat, so a front projection smears one row across them and reads as a pale ledge from the side. Where the cap surface is well behind the face plane (z under about 24, above row 200), use the strand mapping. Clamp fringe and cap UVs below the portrait's crown outline rows (170), or the background and outline show as grey speckles on the crown.
   1.23. Headphone cups sit in front of the hair; any spiky tips beside them start inside the cup's depth, or they cover the cup and read as wings. Taper the cup top and bottom (exponent about 0.85) and centre it where the portrait's silver is widest; rims follow the curved cup face. Push the band out from the head on the sides and forward at the crown so it stays above the bob from the side, but check `edges`: past about 6 px it costs front match.
   1.24. The jaw rows below the mouth face down. Give them the portrait's shadow under the chin (shift the lookup down by the depth they lose, up to 9 rows) so no pale band shows between chin and neck. The neck samples the shadow rows and stays narrow.
1. After the last round: `node check.cjs`, `node AvatarKit/test.cjs`, the Blender conversion, A01 and A03 byte checks, new plates (`Axx-views`, `-profiles`, `-face`, `-compare`, `.glb`, `.blend`), and the SAM Studio page rebuilt (`node build.cjs`, then `git checkout dist/data.js`).

## 6. Review and deliver

1. Run the commands in section 2 for the new preset too, then the Blender conversion. Inspect level front, three-quarter, both profiles, back, face at four angles, bare jaw (`jaw.png`), top, sole, arms out and wave (`fit.png`). Turn until the far lens nearly disappears; look for doubled eyes, floating bridges, second mouths, stretched projections and holes at the shoulder.
1. Re-run the A01 current, A01 classic and A03 reviews and confirm their plates are unchanged.
1. Never present a front-only textured plane, a cached portrait or a still render as the 3D result. Hidden surfaces are estimates. Leave rig, fit and approval fields to the owner.
1. Return: skill path, exact commands, comparison and profile plates, asset IDs reused or added, source and license notes, changed files, remaining defects and the next decision for Sam. Update the matching cast ZIP folder when publishing. Follow `AGENTS.md`: claim in `STATE.md`, small commits, log entry, and push only when Sam says so.

## 7. Mistakes this skill exists to prevent

1. Building from an outdated look (burgundy jacket and keys after the owner chose the black hooded jacket with no keys).
1. A large exposed forehead with a centre part and vertical bangs instead of broad locks sweeping across the brow.
1. Bright eye whites behind the glasses instead of matched iris size, lid angle and fringe shadow.
1. Smooth dome sleeves instead of measured shoulder, elbow, gather and cuff sections.
1. A thin profile and a plain rear: seat, flare, back pockets, hem, sole and denim grain need their own depth and texture.
1. Invented procedural fabric instead of colour sampled from the portrait.
1. Checking only the front: the profile and back are where a fit fails.
1. Calling a fit done from the front view. Sam judged A04 and A06 "not up to the mark" after one pass; four measured rounds raised the overall match from 0.930 to 0.951 (A04) and 0.926 to 0.955 (A06).
1. Judging from the flat review plates. After four rounds the scores were high and Sam still said the models looked bad: temple tabs, a buried headphone band, a mirrored vest back and a white satchel side showed only in studio-quality renders.
