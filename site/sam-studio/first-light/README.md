# First Light | A01 reel

Fifteen-second vertical showcase of SAM A01, built from the Sanctum kit and the [shot plan](../sanctum/dist/reel.html). 1080 x 1920, 30 fps, frames 0 to 449. No dialogue, captions or title cards.

## Files

1. `build_scene.py` builds `first-light.blend` from `../sanctum/dist/A01-Seraph.glb` and `A01-Eclipse.glb`. It only reads the GLBs.
2. `first-light.blend` is the editable scene. Open it in Blender 5.x. Eight cameras switch on the S1 to S8 timeline markers.
3. `render.py` renders frames. Use `animatic`, `preview` or `master`. Existing frames are skipped, so a stopped render resumes.
4. `audio.py` writes the score. Every sound is synthesized in the script, with no samples or outside recordings.
5. `finish.py` adds bloom, vignette and fine grain, then encodes the MP4 with the score.

## Rebuild

```sh
python ../sanctum/restore.py
pip install bpy            # or run the .py files with blender -b -P file.py --
python build_scene.py first-light.blend
python render.py first-light.blend frames master
python audio.py first-light.wav
python finish.py frames first-light.wav First-Light-A01.mp4
```

Renders and MP4s stay out of git, except the finished reel at `final/First-Light-A01-final.mp4` (1080 x 1920, 30 s, a 25 MB copy for download). Sam's copies are in the project folder `roblox-boss/first-light/`.

## How the scene works

1. The reflection is a second character. `Reflection twin` is A01 Eclipse with the halo, planet, orbit, harness and chains hidden. Only the floor's reflection rays see it, never the camera. Before frame 130 and after frame 436, the real Sam is hidden from reflections, so the floor shows the twin instead. Its head and wings are keyed separately from Sam's.
2. `Ctl.Body` drives breathing on a 90-frame period so frames 0 and 450 match. `Ctl.Head` drives the chin drop, the look into the lens and the small turn during the orbit. Hands stay in the jacket.
3. Vesper appears at 90 and floats beside Sam. Its pendant swings on its own when it arrives, on the pulse, on the bass hit and when the orbit starts. The Opal stone and a red point light pulse once at frame 105.
4. The ripple on the floor runs through two value nodes in the `Wet stone` material. The pulse ripple at 105 shrinks the twin's dark wings as it passes. The feather ripple starts at 436 and wraps past frame 449 into frame 0.
5. Seraph Unfurl runs from 180 to 240. A one-bone rig per wing (`Rig.Wing.L` and `Rig.Wing.R`) bends the outer feathers behind the motion and settles them after the landing. The crown feathers unfold eight frames late and overshoot.
6. Shot 8 follows a white feather down from beyond the left wing. Its black copy is visible only in the reflection. As it sinks into the water, the white wings fold away and the twin's dark wings return. The camera lands on the shot 1 path one frame before frame 0.

## Score cues

| Seconds | Sound |
| --- | --- |
| 0 | Low pulse answering the water tap from the end of the loop |
| 0.5 to 3 | Feather flutter for the reflection's twitch, then a close breath |
| 3.5 | Bass knock and one metallic chime, left to decay |
| 6 to 7.5 | Reverse choir, cut at 7.5, then near silence |
| 8 | Main 808 hit, with a feather rush 3 frames later |
| 8 to 13.5 | Sparse 120 BPM half-time phonk, chain ticks on the offbeat |
| 14.53 | Water tap prelaps the loop |

## 30-second cut

The final reel is the 30-second cut, frames 0 to 899, ten shots listed in `plan/SHOTS.md`.

1. `first-light-30.blend` is the editable final scene.
2. `chapel.py`, `arm.py` and `cut30.py` build it on top of `first-light.blend`. `cut30.py` adds the walk with planted feet, the arm raise, the staff that shakes, orbits him upright and hovers over his hand, the head that follows the staff, and the ten cameras.
3. `audio30.py` writes the 30-second score, with footsteps and staff rattle on the motion.
4. The final was rendered with `render.py first-light-30.blend frames master720 all`, finished with `finish.py`, then scaled to 1080 x 1920 with a lanczos filter.
