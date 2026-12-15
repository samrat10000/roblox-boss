# First Light | Lord's animation handoff

Sam wants a 15-second vertical character showcase. The reflection grows dark wings before Sam opens his white wings. The models and plan are ready. The final video, body performance, reflection and audio still need production.

[Shot plan](dist/reel.html) / [Prop sheet](dist/Sanctum.png) / [Separate accessories](dist/Sanctum.zip)

## Preview

First run `python restore.py` in this directory to unpack both assembled GLBs and verify SHA-256. You can also extract the two .glb.gz files directly into dist. All separate props are already unpacked.

From this directory run `python -m http.server 8000 --bind 127.0.0.1 -d dist`. Open [the local plan](http://127.0.0.1:8000/reel.html) for all eight shots, timing and camera cues. The four links open wardrobe studies. The owner-only hosted preview is optional.

## Production order

1. Block at 1080 x 1920, 30 fps, frames 0 through 449. Start with [bare Redline](../A01-Redline.glb). Keep the pocket pose. Add head, shoulder and glasses controls. The body has no skeletal animation.
2. Mirror [A01 Eclipse](dist/A01-Eclipse.glb) into wet stone. Hide the extra accessories. Show one wing twitch while the real shoulders remain bare. Keep the glasses in focus as Sam notices.
3. Introduce [Vesper](dist/Vesper.glb) at frame 90. The cross floats beside Sam. Key its separate Pendant node. Erase the dark reflection on the first pulse.
4. Use [A01 Seraph](dist/A01-Seraph.glb) for the final look. It already contains Vesper and the body. If retaining your rigged Redline, import only [Seraph](dist/Seraph.glb) and Vesper. Use the kit README for transforms. Start Unfurl on frame 180 and land fully open at 240. Preserve the independent crown feathers and add secondary motion.
5. Place the proposed 120 BPM bass drop on frame 240 after 15 quiet frames. Use original or cleared audio. Hold the reveal before the orbit. Return to the opening camera via a falling feather. Check the loop muted and at phone size. Export a 15-second vertical master.

## Rebuild if needed

Run from this folder with Python 3, NumPy and Pillow. Run restore.py before importing the assembled characters. Regeneration overwrites the corresponding outputs.

```sh
python forge.py ../A01-Redline.glb
python gear.py
python motion.py
python cosmos.py
python sanctum.py
python relics.py
python bundle.py
```

The preview sheet is a separate still. The viewer supplies bloom, environment reflections and the backdrop. Recreate those in the final renderer. Three.js 0.170.0 and example modules are bundled under [MIT](dist/LICENSE). The character comes from this repository. The accessory geometry and sky are original procedural assets. Reel links in the plan are visual references only.
