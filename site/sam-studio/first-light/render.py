"""Render FIRST LIGHT frames from first-light.blend.

    python render.py <blend> <out_dir> <preset> [frames]

preset: animatic (270x480, fast), preview (540x960), master (1080x1920),
        master720 (720x1280, about a third of the master's render time).
frames: "all" (default), "0-449", or "10,60,240". Existing frames are skipped,
so an interrupted render can be resumed by running the same command again.
"""
import bpy, sys, os, time

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
blend, out, preset = argv[0], argv[1], argv[2]
spec = argv[3] if len(argv) > 3 else 'all'
bpy.ops.wm.open_mainfile(filepath=blend)
sc = bpy.context.scene
P = {
    'animatic': dict(w=270, h=480, samples=6, blur=False),
    'preview': dict(w=540, h=960, samples=12, blur=True),
    'master': dict(w=1080, h=1920, samples=10, blur=False),
    'master720': dict(w=720, h=1280, samples=10, blur=False),   # upscaled to 1080x1920 by finish.py
}[preset]
sc.render.resolution_x, sc.render.resolution_y = P['w'], P['h']
sc.render.resolution_percentage = 100
sc.cycles.samples = P['samples']
sc.render.use_motion_blur = P['blur']
sc.cycles.adaptive_threshold = 0.05
sc.cycles.max_bounces, sc.cycles.diffuse_bounces, sc.cycles.glossy_bounces = 4, 1, 2
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_depth = '8'
if spec == 'all':
    frames = range(sc.frame_start, sc.frame_end + 1)
elif '-' in spec:
    a, b = spec.split('-')
    frames = range(int(a), int(b) + 1)
else:
    frames = [int(x) for x in spec.split(',')]
os.makedirs(out, exist_ok=True)
for f in frames:
    path = os.path.join(out, '%04d.png' % f)
    if os.path.exists(path):
        continue
    t = time.time()
    sc.frame_set(f)
    sc.render.filepath = path + '.tmp.png'
    bpy.ops.render.render(write_still=True)
    os.replace(path + '.tmp.png', path)
    print('FRAME %d %.1fs' % (f, time.time() - t), flush=True)
